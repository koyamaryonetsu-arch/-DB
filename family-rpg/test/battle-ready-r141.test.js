// 第141回: 戦いの「番が 来た」を なくさない（client/battle-ready.js）
//   前の 行動の えんしゅつが まだの 時に 番が 来ると、あとから 見せた 古い 行動が 番を 消して、戦いが 止まって いた
//   本物の 戦い（shared/battle.js）と 本物の 画面の できごとの しょりを、いろいろな おくれで つないで たしかめる
import { test } from 'node:test';
import assert from 'node:assert/strict';

// ───── にせの DOM（test/battle-cursor-r119.test.js と 同じ 形）─────
const ctxStub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k in t ? t[k] : ctxStub), set: (t, k, v) => { t[k] = v; return true; }, apply: () => ctxStub });
class FakeEl {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.style = { setProperty() {} };
    this.attrs = {};
    this.listeners = {};
    this.className = '';
    this.textContent = '';
    this.isConnected = true;
    this.scrollTop = 0;
    this.scrollLeft = 0;
    this.clientHeight = 100;
    this.clientWidth = 100;
    this.scrollHeight = 100;
    this.offsetHeight = 0;
    this.offsetWidth = 0;
    this.cls = new Set();
    const self = this;
    this.classList = { add: (...k) => k.forEach((x) => self.cls.add(x)), remove: (...k) => k.forEach((x) => self.cls.delete(x)), toggle: (k, on) => { if (on ?? !self.cls.has(k)) self.cls.add(k); else self.cls.delete(k); }, contains: (k) => self.cls.has(k) || String(self.className).split(/\s+/).includes(k) };
  }
  set innerHTML(v) { if (v === '') this.children = []; this.html = v; }
  get innerHTML() { return this.html || ''; }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k]; }
  addEventListener(k, f) { this.listeners[k] = f; }
  removeEventListener() {}
  append(...kids) { for (const k of kids) if (k !== null && k !== undefined) this.children.push(k); }
  prepend(...kids) { this.children.unshift(...kids); }
  insertBefore(k) { this.children.unshift(k); }
  remove() { this.isConnected = false; }
  focus() {}
  blur() {}
  scrollBy() {}
  scrollIntoView() {}
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  getBoundingClientRect() { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; }
  get firstChild() { return this.children[0] || null; }
  get childNodes() { return this.children; }
  getContext() { return ctxStub; }
  toDataURL() { return 'data:,'; }
  get lastElementChild() { return this.children[this.children.length - 1]; }
  get parentElement() { return null; }
}
globalThis.Node = FakeEl;
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [] }, configurable: true, writable: true });
const uiRoot = new FakeEl('div');
globalThis.document = {
  createElement: (t) => new FakeEl(t),
  createTextNode: (t) => ({ text: t }),
  getElementById: (id) => (id === 'ui' ? uiRoot : null),
  head: new FakeEl('head'),
  body: new FakeEl('body'),
  addEventListener() {},
  createRange: () => ({ selectNodeContents() {}, getBoundingClientRect: () => ({ width: 0 }) }),
};
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
globalThis.innerHeight = 800;
globalThis.innerWidth = 1280;
globalThis.ImageData = class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
const realInterval = setInterval;
globalThis.setInterval = (...a) => { const t = realInterval(...a); t.unref?.(); return t; };
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };


const { Game } = await import('../public/js/client/game.js');
const { BattleScene } = await import('../public/js/client/battle.js');
const R = await import('../public/js/client/battle-ready.js');
const { Battle, pub } = await import('../public/js/shared/battle.js');
const { newCharacter, fullHeal } = await import('../public/js/shared/stats.js');
const { makeRng } = await import('../public/js/shared/rng.js');

// 画面（絵は かかない。できごとの しょり・コマンドの まどの 出し入れは 本物）
function scene(b, sid, send) {
  const s = Object.create(BattleScene.prototype);
  const list = b.combatants.map(pub);
  Object.assign(s, {
    game: { sid, audio: { sfx() {} }, net: { send }, me: {} }, c: new Map(list.map((x) => [x.id, { ...x }])), mine: b.allies.filter((a) => a.controller === sid).map((a) => a.id),
    readyQ: [], cur: null, menu: null, queue: [], showing: null, dualUsed: new Set(), ended: false, opened: [], left: 0,
    renderStatus() {}, updateAutoBtn() {}, renderCmdIdle() { this.menu = null; }, closeMenus() { this.menu = null; }, openCommand() { this.menu = {}; this.opened.push(this.cur); },
  });
  return s;
}
// battle.js の update・presentBody の、番に かかわる ところ
function show(s, ev) {
  for (const u of ev.upd || []) { const c = s.c.get(u.id); if (c) R.showUpd(s, c, u, ev); }
  R.afterShow(s);
}
function step(s, dt, slow) {
  if (s.showing && (s.left -= dt) <= 0) s.showing = null;
  if (!s.showing && s.queue.length) { s.showing = s.queue.shift(); s.left = Math.max(350, (s.showing.dur || 900) * 0.75) * slow; show(s, s.showing); }
}
const hero = (id, job = 'warrior') => { const c = newCharacter({ id, name: id, look: {}, job }); c.level = 30; fullHeal(c); return c; };

// 1回の 戦い。people … ひとりずつの 画面の おそさ・送る おくれ・選ぶ 時間。返すもの: 行動の 数・止まった 数・ことわられた 数・1回の 番で 2回 送った 数
function play(seed, people, { wait = true, pet = false, foes = ['tsunousagi', 'dark_bat', 'dark_bat'], ms = 60000 } = {}) {
  const rng = makeRng(seed);
  const allies = people.map((p, i) => ({ char: hero(`h${i}`), controller: `s${i}`, kind: 'player' }));
  if (pet) allies.push({ char: hero('pet', 'priest'), controller: 's0', kind: 'support', manual: true });
  const b = new Battle({ rng: makeRng(seed + 1), allies, enemies: foes, canFlee: true, settings: { wait }, wait });
  for (const c of b.combatants) { c.hp = c.maxHp = 1e6; c.agi = c.side === 'enemy' ? 90 : 60; }
  const out = { acts: 0, stuck: 0, rej: 0, twice: 0 };
  const net = []; // [いつ, すること]
  const turns = new Map();
  const views = people.map((p, i) => {
    const sid = `s${i}`;
    const s = scene(b, sid, (m) => { if (m.cmd) net.push([now + p.lag, () => { const r = b.command(m.actor, m.cmd, sid); if (r.ok) { out.acts++; if (turns.get(m.actor) === 0) out.twice++; turns.set(m.actor, 0); } else { out.rej++; s.onReject(); } }]); });
    return Object.assign(s, { p, think: 0, idle: 0 });
  });
  let now = 0;
  for (; now < ms; now += 50) {
    const evs = b.tick(50).map((e) => JSON.parse(JSON.stringify(e)));
    for (const e of evs) if (e.t === 'ready') turns.set(e.id, 1);
    if (evs.length) for (const v of views) net.push([now + v.p.lag, () => v.onEvents(evs.map((e) => ({ ...e })))]);
    net.sort((a, c) => a[0] - c[0]);
    while (net.length && net[0][0] <= now) net.shift()[1]();
    for (const v of views) {
      if (now > (v.p.intro || 0)) step(v, 50, v.p.slow);
      if (v.menu && (v.think += 50) > v.p.pick) { v.think = 0; v.send({ type: rng.chance(0.2) ? 'defend' : 'attack', target: b.enemies[0].id }); }
      // サーバーは 選ぶのを 待って いるのに、画面に まどが ない（送る・返る おくれ より 長く）
      const waiting = b.allies.some((a) => a.controller === v.game.sid && a.ready && a.alive);
      v.idle = waiting && !v.menu ? v.idle + 50 : 0;
      if (v.idle === 1000 + v.p.lag * 3) out.stuck++;
    }
  }
  return out;
}

test('戦い: 画面が どれだけ おくれても、番が 来たら コマンドの まどが 出る（ひとり・ウェイト）', () => {
  let acts = 0;
  for (let i = 0; i < 40; i++) {
    const r = play(100 + i, [{ slow: 1 + (i % 4), lag: (i % 5) * 60, pick: 200 + (i % 3) * 500, intro: (i % 4) * 800 }]);
    assert.deepEqual([r.stuck, r.rej, r.twice], [0, 0, 0], `${i}: 止まらない・ことわられない・1回の 番で 2回 動かない ${JSON.stringify(r)}`);
    assert.ok(r.acts > 5, `${i}: 動けて いる ${r.acts}`);
    acts += r.acts;
  }
  assert.ok(acts > 300);
});

test('戦い: 家族2人・「めいれいさせろ」の 仲間が いても 同じ', () => {
  for (let i = 0; i < 30; i++) {
    const r = play(300 + i, [{ slow: 1, lag: 0, pick: 300 }, { slow: 1 + (i % 4), lag: 50 * (i % 6), pick: 900, intro: 600 * (i % 4) }], { wait: i % 2 === 0, pet: i % 3 !== 0 });
    assert.deepEqual([r.stuck, r.rej, r.twice], [0, 0, 0], `${i} ${JSON.stringify(r)}`);
    assert.ok(r.acts > 10);
  }
});

// ───── とどく 順番を 1つずつ ─────
function one(sent = []) {
  const b = new Battle({ rng: makeRng(5), allies: [{ char: hero('h'), controller: 's0', kind: 'player' }], enemies: ['pururin'] });
  const s = scene(b, 's0', (m) => sent.push(m));
  const me = s.mine[0], u = (o) => ({ ...pub(b.get(me)), ...o });
  return { s, me, sent, act: (o) => ({ t: 'act', id: 'e1', lines: [], dur: 900, upd: [u(o)] }), next: () => show(s, s.queue.shift()) };
}

test('番の 前に 作られた 行動を あとから 見せても、まどは 出た まま（前は 消えて 止まった）', () => {
  const { s, me, act, next } = one();
  s.onEvents([act({ ready: false, atb: 76, hp: 12 })]);
  s.onEvents([{ t: 'ready', id: me }]);
  assert.equal(s.cur, me);
  next();
  assert.equal(s.cur, me, 'まどは 出た まま');
  assert.ok(s.menu);
  assert.equal(s.c.get(me).hp, 12, 'ほかの 中みは 見せた とおり');
  assert.equal(s.c.get(me).atb, 100);
});

test('ねむり → さめる → 番: 古い「ねむり」を あとから 見せても 消えない', () => {
  const { s, me, act, next } = one();
  s.onEvents([act({ ready: false, status: ['sleep'] }), act({ ready: false, status: [] }), { t: 'ready', id: me }]);
  assert.equal(s.cur, me);
  next(); assert.equal(s.cur, me);
  next(); assert.equal(s.cur, me);
});

test('番が 来た あとに ねむったら、見せた 時に まどを とじる。さめて 番が 来たら また 出る', () => {
  const { s, me, act, next } = one();
  s.onEvents([{ t: 'ready', id: me }, act({ ready: false, status: ['sleep'], atb: 0 })]);
  next();
  assert.equal(s.cur, null);
  s.onEvents([act({ ready: false, status: [] })]); next();
  assert.equal(s.cur, null);
  s.onEvents([{ t: 'ready', id: me }]);
  assert.equal(s.cur, me);
});

test('コマンドを 送った あとは、番の あった ころの 行動を 見せても まどを 出しなおさない（同じ 人が 2回 選べない）', () => {
  const { s, me, sent, act, next } = one();
  s.onEvents([{ t: 'ready', id: me }, act({ ready: true })]);
  s.send({ type: 'attack', target: 'e1' });
  next();
  assert.equal(s.cur, null, '返事を 待つ 間');
  s.onEvents([{ t: 'queued', id: me }, act({ ready: false, queued: true })]);
  s.queue.unshift({ ...act({ ready: true }), evN: 1 }); next(); next();
  assert.equal(s.cur, null, 'ならんだ あと');
  assert.equal(sent.filter((m) => m.cmd).length, 1);
  assert.deepEqual(s.opened, [me], 'まどは 1回だけ');
});

test('ことわられたら、まだ 自分の 番の 時だけ 選びなおす', () => {
  const { s, me } = one();
  s.onEvents([{ t: 'ready', id: me }]);
  s.send({ type: 'flee' });
  s.onReject();
  assert.equal(s.cur, me);
  s.send({ type: 'attack', target: 'e1' });
  s.onEvents([{ t: 'queued', id: me }]);
  s.onReject();
  assert.equal(s.cur, null);
});

test('合体技に さそって 返事を 待つ 間は 出さない。ことわられたら 出る', () => {
  const { s, me, act, next } = one();
  s.showInvite = () => {};
  s.onEvents([{ t: 'ready', id: me }]);
  s.send({ type: 'dual', id: 'x', partner: 'a1' });
  s.onEvents([{ t: 'dualInvite', from: me, to: 'a1', toName: 'ハル' }, act({ ready: true })]);
  next();
  assert.equal(s.cur, null);
  s.onEvents([{ t: 'dualAnswer', ok: false, from: me, to: 'a1' }, { t: 'ready', id: me }]);
  assert.equal(s.cur, me);
});

test('見張り: ゲージ 100 なのに まどが ない → 立てなおす。待って いる 時・ならんだ 時・オートは しない', () => {
  const { s, me } = one();
  const calls = [];
  const g = Object.assign(Object.create(Game.prototype), { battle: s, net: { send() {} }, input: { stack: [] }, script: {}, rescue() { calls.push('rescue'); } });
  const real = performance.now.bind(performance);
  let t = 1000;
  performance.now = () => t;
  try {
    const run = (ms) => { for (let i = 0; i < ms; i += 500) { t += 500; g.watchBattle(); } return calls.splice(0).length; };
    const c = s.c.get(me);
    c.atb = 60;
    assert.equal(run(20000), 0, 'ゲージが まだ');
    c.atb = 100;
    assert.ok(run(9000) >= 1, '取りなおす');
    R.turnUsed(s, me, true);
    assert.equal(run(20000), 0, 'ならんだ');
    R.turnUsed(s, me); c.auto = true;
    assert.equal(run(20000), 0, 'オート');
    c.auto = false; R.turnSent(s, me);
    assert.equal(run(6000), 0, '送った すぐ あと');
    // 番は 来て いるのに まどだけ ない → すぐ 出しなおす（立てなおさない）
    R.turnCame(s, me); c.ready = true;
    assert.equal(run(4000), 0);
    assert.equal(s.cur, me, 'まどが 出た');
  } finally { performance.now = real; }
});
