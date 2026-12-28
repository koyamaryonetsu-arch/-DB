// 第119回 R7: 戦いの 画面の 小さな 直し 2つ（家族の 声 2026-12-08。docs/plan-r118-trim.md の R7の 実装メモ）
//   1. 技を 使ったら、その キャラの 次の 番（次の 戦いも）で 技の 一覧を 開くと 同じ タブ・同じ 技に カーソル。
//      いちばん 上の コマンドも 前に えらんだ 物。消えた 技は 近い 行・消えた タブは ふだんの はじめの タブ
//   2. もうすぐ ひらめきそうな 技（メニューの「もうすぐ！」と 同じ きまり）の 名前を 黄色の 文字に・説明の まどに 1行
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// ───── にせの DOM（test/trim-r118c.test.js と 同じ 形）─────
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
    this.classList = { add: (...k) => k.forEach((x) => self.cls.add(x)), remove: (...k) => k.forEach((x) => self.cls.delete(x)), toggle: (k, on) => { if (on ?? !self.cls.has(k)) self.cls.add(k); else self.cls.delete(k); }, contains: (k) => self.cls.has(k) };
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

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const texts = (e) => [e.textContent, ...(e.children || []).flatMap((k) => (k instanceof FakeEl ? texts(k) : []))].filter(Boolean);

await import('../public/js/client/ui/menu.js'); // 読みこむ じゅん（client/battle.js だけを 先に 読むと ui の 輪が とける 前に よばれる）
const { BattleScene } = await import('../public/js/client/battle.js');
const CUR = await import('../public/js/client/battle-cursor.js');
const { Battle, pub } = await import('../public/js/shared/battle.js');
const { newCharacter, fullHeal, hiraOfJob, learnedAbilities } = await import('../public/js/shared/stats.js');
const { JOBS, jobBattlesForLevel } = await import('../public/js/shared/data/jobs.js');
const { makeRng } = await import('../public/js/shared/rng.js');
const { hiraSoonList, hiraSoonOf, hiraSoonKeys, hiraSoonLine, HIRA_SOON_TEXT } = await import('../public/js/shared/hira-soon.js');
const { hiraTier } = await import('../public/js/client/ui/hira-view.js');
const { checkText } = await import('../tools/kanji-check.mjs');

function char(job, id, { level = 30, jobLv = 20, use = {} } = {}) {
  const c = newCharacter({ id, name: id, look: {}, job });
  c.level = level;
  c.jobs[job] = { lv: jobLv, b: jobBattlesForLevel(jobLv, JOBS[job].tier) };
  c.skillUse = { ...use };
  fullHeal(c);
  return c;
}

// 本物の 戦い（サーバーの Battle）の 味方の 見え方（pub）を 画面に わたす
function snapOf(chars) {
  const b = new Battle({ rng: makeRng(5), canFlee: true, allies: chars.map((c) => ({ char: c, controller: 's1', kind: 'player' })), enemies: ['pururin', 'pururin'] });
  b.flush?.();
  return { b, list: b.combatants.map(pub) };
}

const fakeInput = () => {
  const stack = [];
  return {
    stack, touch: false, pad: { on: false },
    push(h) { stack.push(h); return h; },
    pop(h) { const i = stack.lastIndexOf(h); if (i >= 0) stack.splice(i, 1); },
    emit(a, rep) { stack[stack.length - 1]?.onNav?.(a, rep); },
  };
};

// 画面（BattleScene）の 中みだけ（絵は かかない）
function scene(list, me) {
  const sent = [];
  const game = { input: fakeInput(), audio: { sfx() {}, play() {} }, me, net: { send: (m) => sent.push(m) }, field: null };
  const s = Object.create(BattleScene.prototype);
  Object.assign(s, {
    game, sent, c: new Map(list.map((x) => [x.id, { ...x, flash: 0, dead: 0, lunge: 0 }])), mine: list.filter((x) => x.side === 'ally').map((x) => x.id),
    readyQ: [], cur: null, canFlee: true, noSpells: false, dualUsed: new Set(), tried: new Set(), wkLocal: new Map(), time: 0, ended: false,
    cmdEl: new FakeEl('div'), infoEl: new FakeEl('div'), root: new FakeEl('div'),
  });
  s.renderStatus = () => {};
  return s;
}
const turn = (s, id) => {
  s.cur = id;
  s.openCommand();
  return s.menu;
};
// カーソルを その 値まで（十字キーの 下）
function moveTo(s, pred) {
  for (let i = 0; i < 80 && !pred(s.menu.current); i++) s.game.input.emit('down');
  assert.ok(pred(s.menu.current), 'カーソルが とどく');
}
// 決定（A）は おした 形を 見せてから（ListMenu の press 130ms）
const A = async (s) => {
  s.game.input.emit('a');
  await new Promise((r) => setTimeout(r, 160));
};
const tabOf = (s) => s.cmdEl.children.find((k) => k.className === 'b-tabs');

// ─────────────────────────── 2. ひらめきの 黄色 ───────────────────────────
test('R7 ひらめき: もうすぐ は メニューの「もうすぐ！」（hiraTier の near）と 同じ きまり', () => {
  const c = char('mage', 'm1', { use: { mera: 30, hyado: 20, rukani: 2 } });
  const { b } = snapOf([c]);
  const a = b.allies[0];
  const soon = hiraSoonList(a);
  assert.deepEqual(soon.map((x) => x.id), ['hk_triple_mera'], 'メラ 30回 → トリプルメラ。ルカニが たりない 氷の矢は まだ');
  assert.deepEqual(soon[0].req, [['mera', 30, 30]]);
  assert.deepEqual([...hiraSoonKeys(soon)], ['mera']);
  // メニュー（hira-view.js）と 同じ: 今の 職業の ひらめき技は みな 同じ 答え
  const known = new Set(learnedAbilities(c));
  for (const id of hiraOfJob(c)) assert.equal(soon.some((x) => x.id === id), hiraTier(c, id, known) === 'near', id);
  // 説明の 1行（メニューと 同じ 形「メラ 30/30回」）
  assert.equal(hiraSoonLine(soon, 'mera'), `${HIRA_SOON_TEXT}（メラ 30/30回）`);
  assert.equal(hiraSoonLine(soon, 'hyado'), '');
  assert.deepEqual(checkText(HIRA_SOON_TEXT).length ? checkText(HIRA_SOON_TEXT) : [], [], '漢字の きまり');
  // 回数が ふえると 数えなおす（ルカニ 5回 → 氷の矢も）
  b.countUse(a, 'rukani');
  b.countUse(a, 'rukani');
  b.countUse(a, 'rukani');
  assert.deepEqual(pub(a).hiraSoon.map((x) => x.id).sort(), ['hk_koori_ya', 'hk_triple_mera']);
  assert.match(hiraSoonLine(pub(a).hiraSoon, 'rukani'), /ヒャド 20\/20回・ルカニ 5\/5回/);
  // ひらめいたら 消える
  a.abilities = [...a.abilities, 'hk_triple_mera'];
  assert.deepEqual(pub(a).hiraSoon.map((x) => x.id), ['hk_koori_ya']);
  // 敵・魔物の 仲間は なし
  assert.equal(pub(b.enemies[0]).hiraSoon, undefined);
  assert.deepEqual(hiraSoonOf({ side: 'ally', mon: 'slime', use: null, abilities: [] }), []);
});

test('R7 ひらめき: 戦いの 技の 一覧で 黄色の 文字（もうすぐの もとの 技だけ）・説明の まどに「もうすぐひらめきそう！」', async () => {
  store.clear();
  const c = char('mage', 'm2', { use: { mera: 30 } });
  const { list } = snapOf([c]);
  const me = list.find((x) => x.side === 'ally');
  const s = scene(list, { jobs: c.jobs, items: [] });
  turn(s, me.id);
  moveTo(s, (it) => it?.value === 'spell');
  await A(s);
  // お気に入りが ない ので はじめの タブ（今の職業）。メラは 黄色・ヒャドは ふつう
  const rows = s.menu.items.filter((x) => !x.header);
  const mera = rows.find((x) => x.value === 'mera');
  const hyado = rows.find((x) => x.value === 'hyado');
  assert.ok(mera && hyado);
  assert.match(mera.html, /<span class="hsoon">メラ<\/span>/);
  assert.match(mera.cls, /hsoon-row/);
  assert.doesNotMatch(hyado.html, /hsoon/);
  // カーソルを メラへ → 説明の まどの 1行め（お気に入りの ボタンの つぎ）
  moveTo(s, (it) => it?.value === 'mera');
  const ln = s.infoEl.children.find((k) => k.className === 'ln small hsoon-ln');
  assert.ok(ln, '説明の まどに 黄色の 1行');
  assert.equal(ln.textContent, 'もうすぐひらめきそう！（メラ 30/30回）');
  moveTo(s, (it) => it?.value === 'hyado');
  assert.ok(!s.infoEl.children.some((k) => k.className === 'ln small hsoon-ln'), 'ヒャドには 出ない');
  // MP が たりない（灰色）でも 黄色の まま（.dis の 中の .hsoon）
  s.c.get(me.id).mp = 0;
  s.abilityMenu(s.menu.items.filter((x) => !x.header).map((x) => x.value), 'spell', { tab: 'job' });
  const dm = s.menu.items.find((x) => x.value === 'mera');
  assert.equal(dm.disabled, true);
  assert.match(dm.html, /class="hsoon"/);
});

test('R7 ひらめき: CSS（黄色・灰色・印と まざっても 分かる・説明の 行）', () => {
  const css = src('public/css/style.css');
  assert.match(css, /#battle \.b-cmd \.menu \.item \.hsoon \{ color: #ffe23d; text-shadow:/);
  assert.match(css, /#battle \.b-cmd \.menu \.item\.dis \.hsoon \{ text-decoration: underline dotted/);
  assert.match(css, /#battle \.b-cmd \.menu \.item\.hsoon-row \{ box-shadow: inset 3px 0 0 #ffe23d; \}/);
  assert.match(css, /\.b-info \.hsoon-ln \{ color: #ffe23d; \}/);
  // 種類の 色（.l）より あと・より 強い（#battle つき）
  assert.ok(css.indexOf('.hsoon {') > css.indexOf('.b-cmd .menu .item.k-dmg .l'));
});

// ─────────────────────────── 1. カーソルを おぼえる ───────────────────────────
test('R7 カーソル: 技を 使うと 次の 番は いちばん 上の コマンドも 技の 一覧も 同じ 所（タブ・技）', async () => {
  store.clear();
  const c = char('mage', 'm3');
  const { list } = snapOf([c]);
  const me = list.find((x) => x.side === 'ally');
  const s = scene(list, { jobs: c.jobs, items: [] });
  // はじめは「戦う」
  assert.equal(turn(s, me.id).current.value, 'attack');
  moveTo(s, (it) => it?.value === 'spell');
  await A(s);
  // L・R で ほかの タブへ（呪文の 種類の タブ）→ 下の 方の 技を 使う
  s.game.input.emit('r');
  const rows = () => s.menu.items.filter((x) => !x.header);
  const target = rows()[rows().length - 1];
  moveTo(s, (it) => it?.value === target.value);
  await A(s);
  // 相手を えらぶ（敵）→ 送る
  if (s.targeting) await A(s);
  const sent = s.sent.filter((m) => m.t === 'battle').pop();
  assert.equal(sent?.cmd?.id, target.value, '技を 使った');
  const used = CUR.lastUsed(me, 'spell');
  assert.equal(used.value, target.value);
  assert.notEqual(used.tab, 'job', 'はじめの タブ（今の職業）では ない タブ');
  // 次の 番: コマンドは「呪文」・開くと 同じ タブ・同じ 技
  assert.equal(turn(s, me.id).current.value, 'spell', 'いちばん 上は 前の コマンド');
  await A(s);
  assert.equal(s.menu.current.value, target.value, '同じ 技');
  const rec = JSON.parse(store.get('kizuna_bused'))[`${me.charId}:spell`];
  assert.equal(rec.tab, used.tab);
  assert.ok(tabOf(s), 'タブの 札');
  // B で もどると コマンドは 呪文の まま
  s.game.input.emit('b');
  assert.equal(s.menu.current.value, 'spell');
  // 戦うを えらんで 使う → 次は 戦う
  moveTo(s, (it) => it?.value === 'attack');
  await A(s);
  await A(s);
  assert.equal(turn(s, me.id).current.value, 'attack');
  // でも 呪文を 開けば 前の 技（技の 一覧の 記おくは そのまま）
  moveTo(s, (it) => it?.value === 'spell');
  await A(s);
  assert.equal(s.menu.current.value, target.value);
});

test('R7 カーソル: ★お気に入りが ある 時も 使った タブ（ほかの技 → ほかの技・★ → ★）', async () => {
  store.clear();
  const c = char('mage', 'f1');
  c.favorites = ['io'];
  const { list } = snapOf([c]);
  const me = list.find((x) => x.side === 'ally');
  assert.deepEqual(me.favs, ['io']);
  const s = scene(list, { jobs: c.jobs, items: [] });
  turn(s, me.id);
  moveTo(s, (it) => it?.value === 'spell');
  await A(s);
  assert.ok(s.menu.items.every((x) => x.header || x.fav), 'はじめは ★お気に入り');
  // R で ほかの技（今の職業）→ メラ
  s.game.input.emit('r');
  assert.ok(s.menu.items.some((x) => x.value === 'mera' && !x.fav));
  moveTo(s, (it) => it?.value === 'mera');
  await A(s);
  if (s.targeting) await A(s);
  turn(s, me.id);
  await A(s);
  assert.equal(s.menu.current.value, 'mera');
  assert.equal(s.menu.current.fav, false, 'ほかの技の タブの まま');
  // L で ★へ → イオ を 使う → 次は ★の イオ
  s.game.input.emit('l');
  assert.ok(s.menu.items.every((x) => x.header || x.fav));
  moveTo(s, (it) => it?.value === 'io');
  await A(s);
  if (s.targeting) await A(s);
  turn(s, me.id);
  await A(s);
  assert.equal(s.menu.current.value, 'io');
  assert.equal(s.menu.current.fav, true);
});

test('R7 カーソル: 次の 戦いも おぼえて いる（キャラごと。家族・仲間 それぞれ）', async () => {
  store.clear();
  const c1 = char('mage', 'k1');
  const c2 = char('mage', 'k2');
  let { list } = snapOf([c1, c2]);
  let s = scene(list, { jobs: c1.jobs, items: [] });
  const [p1, p2] = list.filter((x) => x.side === 'ally');
  turn(s, p1.id);
  moveTo(s, (it) => it?.value === 'spell');
  await A(s);
  moveTo(s, (it) => it?.value === 'io');
  await A(s);
  if (s.targeting) await A(s);
  // 2人めは 何も 使って いない: 戦う・技の 一覧は ふだんの はじめ
  assert.equal(turn(s, p2.id).current.value, 'attack');
  moveTo(s, (it) => it?.value === 'spell');
  await A(s);
  assert.notEqual(s.menu.current.value, 'io');
  // 次の 戦い（新しい 画面・新しい id）
  ({ list } = snapOf([c1, c2]));
  s = scene(list, { jobs: c1.jobs, items: [] });
  const q1 = list.find((x) => x.charId === p1.charId);
  assert.equal(turn(s, q1.id).current.value, 'spell');
  await A(s);
  assert.equal(s.menu.current.value, 'io');
});

test('R7 カーソル: 使わない に した 技（R2）・MP たりない・タブが 消えた 時も こわれない', async () => {
  store.clear();
  const c = char('mage', 'k3');
  const { list } = snapOf([c]);
  const me = list.find((x) => x.side === 'ally');
  const s = scene(list, { jobs: c.jobs, items: [] });
  turn(s, me.id);
  moveTo(s, (it) => it?.value === 'spell');
  await A(s);
  const rows = () => s.menu.items.filter((x) => !x.header);
  const i0 = 2;
  const pick = rows()[i0];
  moveTo(s, (it) => it?.value === pick.value);
  await A(s);
  if (s.targeting) await A(s);
  assert.ok(CUR.lastUsed(me, 'spell').tab, '使った タブ');
  // MP 0（灰色）でも その 技に カーソル
  s.c.get(me.id).mp = 0;
  turn(s, me.id);
  await A(s);
  assert.equal(s.menu.current.value, pick.value);
  assert.equal(s.menu.current.disabled, true);
  s.c.get(me.id).mp = 999;
  // 使わない に した（一覧から 消える）→ 近い 行（同じ 番号 あたり）
  s.c.get(me.id).cmdOff = [pick.value];
  turn(s, me.id);
  await A(s);
  assert.notEqual(s.menu.current.value, pick.value);
  const idx = s.menu.items.indexOf(s.menu.current);
  assert.ok(Math.abs(idx - s.menu.items.findIndex((x) => !x.header) - i0) <= 1, '近い 行');
  // その 技だけ のこして ほかを みな 使わない に → のこった 技
  const all = s.c.get(me.id).abilities.slice();
  s.c.get(me.id).cmdOff = all.filter((id) => id !== 'mera');
  turn(s, me.id);
  await A(s);
  assert.equal(s.menu.current.value, 'mera', 'のこった 技');
  // タブごと 消えた（前に 使った タブが 今の 一覧に ない）→ ふだんの はじめの タブ（今の職業）の 先頭
  s.c.get(me.id).cmdOff = [];
  CUR.rememberUsed(me, 'spell', 'heal', 'hoimi', 3);
  turn(s, me.id);
  await A(s);
  assert.ok(tabOf(s).children.some((k) => /\bsel\b/.test(k.className || '') && /bt-job/.test(k.className)), '今の職業の タブ');
  assert.equal(s.menu.current.value, pick.value, 'その タブで 前に えらんだ 技（第35回からの タブごとの 記おく）');
  // こわれた 記おく（へんな 値）でも 先頭
  store.set('kizuna_bused', '{"x":1');
  store.set('kizuna_bcmd', 'oops');
  s.c.get(me.id).cmdOff = [];
  assert.equal(turn(s, me.id).current.value, 'attack');
});

test('R7 カーソル: えらぶ 所の きまり（battle-cursor.js）', () => {
  const items = [{ header: true, label: 'h' }, { value: 'a' }, { value: 'b', disabled: true }, { header: true }, { value: 'c' }];
  assert.equal(CUR.pickStart(items, 'b'), 2, '灰色でも その 技');
  assert.equal(CUR.pickStart(items, 'zz', 3), 2, '見出しは とばして 近い 行（同じ 近さなら 上）');
  assert.equal(CUR.pickStart(items, 'zz', 0), 1);
  assert.equal(CUR.pickStart(items, 'zz', 99), 4, 'はみ出した 番号は いちばん 下');
  assert.equal(CUR.pickStart(items, 'zz', -1), -1, '番号が ない 時は 先頭');
  assert.equal(CUR.pickStart(items, null), -1);
  assert.equal(CUR.cmdStart([{ value: 'attack' }, { value: 'spell', disabled: true }], 'spell'), -1, 'えらべない コマンドには おかない');
  assert.equal(CUR.cmdStart([{ value: 'attack' }, { value: 'spell' }], 'spell'), 1);
  assert.equal(CUR.usedTab([{ id: 'fav' }, { id: 'one' }], { tab: 'one' }), 'one');
  assert.equal(CUR.usedTab([{ id: 'fav' }], { tab: 'one' }), null);
  store.clear();
  CUR.rememberCmd({ charId: 'x' }, 'tactics');
  assert.equal(CUR.lastCmd({ charId: 'x' }), null, '作戦は おぼえない');
  CUR.rememberCmd({ charId: 'x' }, 'item');
  assert.equal(CUR.lastCmd({ charId: 'x' }), 'item');
  assert.equal(CUR.lastCmd({ charId: 'y' }), null, 'キャラごと');
});

test('R7 カーソル: 画面の つなぎ（client/battle.js・battle-dual.js）', async () => {
  const b = src('public/js/client/battle.js');
  const menu = b.slice(b.indexOf('  abilityMenu(ids, page'), b.indexOf('  // 第35回: まえに 見た タブ'));
  assert.match(menu, /const used = keep \? null : lastUsed\(a, page\);/);
  assert.match(menu, /usedTab\(tabs, used\) \|\| battleStartTab\(tabs, this\.lastTab\(a, page\)\)/);
  assert.match(menu, /const start = pickStart\(items, last, used && used\.tab === cur\.id \? used\.idx : -1\);/);
  assert.match(menu, /rememberUsed\(a, page, cur\.id, it\.value, items\.indexOf\(it\)\);/);
  const cmd = b.slice(b.indexOf('  openCommand() {'), b.indexOf('  // keep: { off }'));
  assert.match(cmd, /const cmdAt = (?:items\[0\]\?\.value === C14D_CMD(?: \|\| (?:items\[0\]\?\.value === C\d+[A-D]_[A-Z]+|C\d+[A-D]*_CMDS\.has\(items\[0\]\?\.value\)|\(C18_CMDS\.has\(items\[0\]\?\.value\) && c18Urgent\(this, a\)\)))* \? 0 : )?cmdStart\(items, lastCmd\(a\)\);/); // 第148回:「わける」・第154回:「骨を立てる」・第156〜159回 の 時は そこから。第173回:「ふんばる」は 次の 番に 飲まれる 時だけ
  // はじめから そこに なるのは、その ボスだけの コマンド。いつもの コマンドは まざらない（まざると、前の コマンドを おぼえて いない）
  const [{ C15D_RAISE }, { C16A_OKE }, { C16BC_CMDS }, { C16D_CMDS }, { C17_CMDS }, { C18_CMDS }] = await Promise.all(['c15d', 'c16a', 'c16bc', 'c16d', 'c17', 'c18'].map((k) => import(`../public/js/client/battle-${k}.js`)));
  for (const v of [C15D_RAISE, C16A_OKE, ...C16BC_CMDS, ...C16D_CMDS, ...C17_CMDS, ...C18_CMDS]) assert.match(v, /^c1[5-8]/, v);
  assert.match(cmd, /rememberCmd\(a, it\.value\);/);
  assert.match(cmd, /if \(cmdAt >= 0 && this\.menu\) \{\n      this\.menu\.idx = cmdAt;\n      this\.menu\.updateSel\(\);/);
  // 合体技・魔法剣 も 前の 技
  const d = src('public/js/client/battle-dual.js');
  assert.match(d, /v\.rememberPick\(me, 'dual', list\[0\]\.id\)/);
  assert.match(d, /\}, start, start >= 0 && me \? v\.lastScroll\(me, 'dual'\) : null\);/);
  assert.match(b, /this\.rememberPick\(a, 'mahouken', mkKey\(it\.value\)\);/);
  // 道具は 前から（第35回 ごろ）
  assert.match(b, /if \(a\) this\.rememberPick\(a, 'item', it\.value\);/);
  // docs
  const doc = src('docs/plan-r118-trim.md');
  assert.ok(doc.includes('R7の 実装メモ（技の カーソル・ひらめきの 黄色）'));
});
