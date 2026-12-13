// 第131回 R131U: 戦いの 技の 一覧の 小さな 直し 2つ（家族の 声 2026-12-13。docs/plan-r118-trim.md の「R131U の 実装メモ」）
//   1「スマホの時、戦闘中技は8個出るように文字のサイズか、技の紹介文を調整して。今は6個しか出てない」
//   2「お気に入りから、他の技に移行するのは、今まで通りにして。わざわざボタン変えるのややこしい」
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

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

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const texts = (e) => [e.textContent, ...(e.children || []).flatMap((k) => (k instanceof FakeEl ? texts(k) : []))].filter(Boolean);

await import('../public/js/client/ui/menu.js'); // 読みこむ じゅん（battle-cursor-r119 と 同じ）
const { BattleScene } = await import('../public/js/client/battle.js');
const { JOBS, jobBattlesForLevel } = await import('../public/js/shared/data/jobs.js');
const { makeRng } = await import('../public/js/shared/rng.js');
const { Battle, pub } = await import('../public/js/shared/battle.js');
const { newCharacter, fullHeal } = await import('../public/js/shared/stats.js');
const { FAV_SORT_LABEL } = await import('../public/js/client/ui/r120-css.js');
const { favKeyHint } = await import('../public/js/client/ui/skillinfo.js');
const { SKILL_LIST_CLASS } = await import('../public/js/client/battle-r131.js');
const { checkText } = await import('../tools/kanji-check.mjs');


// ─────────── R10 の テスト（fav-r120）と 同じ 小さな 戦いの 画面 ───────────
function char(id) {
  const c = newCharacter({ id, name: id, look: {}, job: 'mage' });
  c.level = 30;
  c.jobs.mage = { lv: 20, b: jobBattlesForLevel(20, JOBS.mage.tier) };
  c.jobs.warrior = { lv: 10, b: jobBattlesForLevel(10, JOBS.warrior.tier) };
  c.jobs.priest = { lv: 10, b: jobBattlesForLevel(10, JOBS.priest.tier) };
  fullHeal(c);
  return c;
}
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
function moveTo(s, pred) {
  for (let i = 0; i < 80 && !pred(s.menu.current); i++) s.game.input.emit('down');
  assert.ok(pred(s.menu.current), 'カーソルが とどく');
}
const A = async (s) => {
  s.game.input.emit('a');
  await new Promise((r) => setTimeout(r, 160));
};
const tabBar = (s) => s.cmdEl.children.find((k) => String(k.className).includes('b-tabs'));
const rows = (s) => s.menu.items.filter((x) => !x.header).map((x) => x.value);
const FAVS = ['hoimi', 'behoimi', 'mera', 'io', 'kabau', 'tamashii', 'chikaratame'];
const tick = () => new Promise((r) => setTimeout(r, 20));
const barTexts = (s) => tabBar(s).children.map((k) => k.textContent).filter(Boolean);
const tapEl = (k) => (k.listeners.click?.({ stopPropagation() {} }) ?? k.onclick?.({ stopPropagation() {} }));
async function open(id, page) {
  store.clear();
  const c = char(id);
  c.favorites = FAVS.slice();
  const { list } = snapOf([c]);
  const me = list.find((x) => x.side === 'ally');
  const s = scene(list, { jobs: c.jobs, items: [] });
  s.cur = me.id;
  s.openCommand();
  moveTo(s, (it) => it?.value === page);
  await A(s);
  return { s, me };
}
// 長おし・Y の まどの「並び替え」（2ばんめ）
async function sortVia(s) {
  s.game.input.emit('y');
  assert.ok(s.favPop, '長おし・Y の まど');
  s.game.input.emit('down');
  s.game.input.emit('a');
  await tick();
  assert.ok(s.favGrab, '並び替えに 入った');
}

// ─────────────────────────── 1. ★お気に入り → ほかの技（R10 より 前と 同じ）───────────────────────────

test('R131U ★お気に入りの 札: R10 より 前と 同じ［←］［★お気に入り］［ほかの技 ▶］（並び替えの 札は ない）', async () => {
  const { s } = await open('u1', 'skill');
  assert.equal(s.menu.items.some((x) => x.header), true, '呪文・技の 2つの まとまりは のこる');
  assert.deepEqual(barTexts(s), ['←', '★お気に入り', 'ほかの技 ▶']);
  assert.ok(!barTexts(s).includes(FAV_SORT_LABEL));
  assert.equal(s.menu.current.value, 'kabau', '特技から 開くと 技の 先頭');
  // ほかの技 ▶ の 札 → ほかの技の タブ（L・R と 同じ）
  tapEl(tabBar(s).children.find((k) => k.textContent === 'ほかの技 ▶'));
  assert.notEqual(barTexts(s)[1], '★お気に入り');
  assert.ok(barTexts(s).includes('ほかの技：'), 'ほかの技の 札');
  assert.ok(!s.menu.items.some((x) => x.header));
  // ★ の 札で もどる → 前と 同じく 開いた ほうの まとまりの 先頭（技の 先頭）
  tapEl(tabBar(s).children.find((k) => k.textContent === '★'));
  assert.deepEqual(barTexts(s), ['←', '★お気に入り', 'ほかの技 ▶']);
  assert.equal(s.menu.current.value, 'kabau');
});

test('R131U L・R（Q・E）: ★お気に入り → ほかの技の タブ → … → ★お気に入り（R10 より 前と 同じ）', async () => {
  const { s } = await open('u2', 'skill');
  s.game.input.emit('r');
  assert.ok(barTexts(s).includes('ほかの技：'), 'R で ほかの技');
  assert.ok(!s.menu.items.some((x) => x.value === 'hoimi'), 'ほかの技は その ページ（特技）の 技 だけ');
  s.game.input.emit('l');
  assert.deepEqual(barTexts(s), ['←', '★お気に入り', 'ほかの技 ▶'], 'L で ★お気に入り');
  assert.equal(s.menu.current.value, 'kabau', 'もどった 時も 技の 先頭（前は 呪文の 先頭に なって いた）');
  // 呪文から 開いた 時は 呪文の 先頭
  const r = await open('u2b', 'spell');
  r.s.game.input.emit('r');
  r.s.game.input.emit('l');
  assert.equal(r.s.menu.current.value, 'hoimi');
});

test('R131U 長おし・Y の まど: いちばん 上は 前と 同じ「お気に入りからはずす」（Y → 決定 で 外れる）・2ばんめが「並び替え」', async () => {
  const { s, me } = await open('u3', 'skill');
  moveTo(s, (it) => it?.value === 'tamashii');
  s.game.input.emit('y');
  assert.ok(s.favPop);
  const pop = s.game.input.stack[s.game.input.stack.length - 1].menu;
  assert.deepEqual(pop.items.map((x) => x.label), ['☆お気に入りからはずす', FAV_SORT_LABEL, 'やめる']);
  s.game.input.emit('a');
  await tick();
  assert.ok(!s.favGrab, '並び替えには 入らない');
  assert.ok(!s.favsOf(s.c.get(me.id)).includes('tamashii'), 'Y → 決定 で お気に入りから 外れる（前と 同じ）');
  // ほかの技の 一覧では まどに「並び替え」は 出ない
  s.game.input.emit('r');
  s.game.input.emit('y');
  const pop2 = s.game.input.stack[s.game.input.stack.length - 1].menu;
  assert.ok(!pop2.items.some((x) => x.value === 'sort'));
});

test('R131U 並び替えの 間も 札は かわらない（ボタンは 説明の まど）・L・R・札の タップで 今までどおり ほかの技へ（並び替えは やめる）', async () => {
  const { s, me } = await open('u4', 'skill');
  await sortVia(s);
  assert.deepEqual(barTexts(s), ['←', '★お気に入り', 'ほかの技 ▶'], '並び替えの 間も 札は そのまま');
  for (const t of ['やめる', `${FAV_SORT_LABEL}中`, '▲', '▼', '◀', '▶', '置く']) assert.ok(texts(s.infoEl).includes(t), t);
  assert.ok(s.infoEl.cls.has('fav-sortinfo'));
  // 動かしてから R → 並び替えは やめる（元に もどる・おくらない）・ほかの技へ
  s.game.input.emit('right');
  assert.notDeepEqual(s.favGrab.ids, s.favGrab.orig);
  const n = s.sent.length;
  s.game.input.emit('r');
  assert.equal(s.favGrab, null);
  assert.ok(barTexts(s).includes('ほかの技：'));
  assert.equal(s.sent.filter((m) => m.t === 'menu').length, s.sent.slice(0, n).filter((m) => m.t === 'menu').length, 'おくらない');
  assert.deepEqual(s.favsOf(s.c.get(me.id)), FAVS, '並びは 元の まま');
  assert.ok(!s.infoEl.cls.has('fav-sortinfo'), '説明の まどは ふだんに もどる');
  // ★へ もどって もう一度 → ほかの技 ▶ の 札を タップ
  s.game.input.emit('l');
  await sortVia(s);
  tapEl(tabBar(s).children.find((k) => k.textContent === 'ほかの技 ▶'));
  assert.equal(s.favGrab, null);
  assert.ok(barTexts(s).includes('ほかの技：'));
  // 説明の まどの「置く」で 置く（R10 と 同じ。サーバーへ op: order）
  s.game.input.emit('l');
  await sortVia(s);
  s.game.input.emit('right');
  const put = s.infoEl.children.find((k) => String(k.className).includes('fav-sortbar')).children.find((k) => k.textContent === '置く');
  tapEl(put);
  const msg = s.sent.filter((m) => m.t === 'menu' && m.action === 'favorite').pop();
  assert.equal(msg.op, 'order');
  assert.deepEqual(msg.ids, ['hoimi', 'behoimi', 'mera', 'io', 'tamashii', 'kabau', 'chikaratame']);
  assert.deepEqual(barTexts(s), ['←', '★お気に入り', 'ほかの技 ▶']);
});

test('R131U R7 の カーソルの 記おくは そのまま（ほかの技で 使った 技 → 次も その タブ・その 技）', async () => {
  const { s } = await open('u5', 'skill');
  s.game.input.emit('r');
  const pick = s.menu.items.find((x) => !x.header && !x.disabled);
  moveTo(s, (it) => it?.value === pick.value);
  await A(s);
  s.openCommand();
  moveTo(s, (it) => it?.value === 'skill');
  await A(s);
  assert.equal(s.menu.current.value, pick.value, '前に 使った 技');
  assert.ok(barTexts(s).includes('ほかの技：'), '前に 使った タブ');
});

// ─────────────────────────── 2. スマホで 技が 8こ ───────────────────────────

test('R131U スマホの たてむき: 技の 一覧の 間は b-skl（説明は 2行・行は うすく）。ほかの まどでは 外す', async () => {
  const { s } = await open('u6', 'skill');
  assert.ok(s.root.cls.has(SKILL_LIST_CLASS), '技の 一覧の 間は しるし');
  s.openCommand();
  assert.ok(!s.root.cls.has(SKILL_LIST_CLASS), 'コマンドに もどると 外す');
  const css0 = src('public/js/client/ui/r131-css.js');
  const css = css0.slice(css0.indexOf('const CSS'));
  const portrait = css.slice(css.indexOf('@media (max-aspect-ratio: 1/1)'));
  // たてむきの タッチの 画面 だけ（PC・よこむきは かわらない）
  assert.ok(css.indexOf('#battle.b-skl') > css.indexOf('@media (max-aspect-ratio: 1/1)'));
  assert.match(portrait, /body\.touch #battle\.b-skl \.b-info\.hasfav, body\.touch #battle\.b-skl \.b-info\.fav-sortinfo \{\s*height: calc\(2\.8em \+ 0\.5em \+ 6px\); max-height: none; overflow: hidden; line-height: 1\.4;/, '説明は 2行の 高さ');
  assert.match(portrait, /-webkit-line-clamp: 2;/, '長い 文は 2行で 切る');
  // 行の 高さ: 前は var(--bcmd-h) * 1.08・すきま 0.3em → 0.94・0.2em（文字の 大きさは ほぼ 同じ）
  const m = portrait.match(/\.b-cmd \.menu \.item \{ min-height: calc\(var\(--bcmd-h\) \* ([0-9.]+)\); font-size: var\(--bcmd-fs\);/);
  assert.ok(m && Number(m[1]) < 1.08 && Number(m[1]) >= 0.9, '行は 少し うすい（タップしやすさは なるべく）');
  assert.match(portrait, /\.b-cmd \.menu \{ row-gap: 0\.2em; \}/);
  // せまい 画面（390×664 で 4人・毒）でも 8こ: 一覧の 間 だけ メッセージは 1行・つよさの まどは 2行（状態は 名前の 行・MP は 数だけ）・行動ゲージは 細い 線
  assert.match(portrait, /body\.touch #battle\.b-skl\.has-info \.b-msg \{ height: 2\.6em; \}/);
  assert.match(portrait, /body\.touch #battle\.b-skl \.b-mem \{ display: grid;/);
  assert.match(portrait, /body\.touch #battle\.b-skl \.b-mem \.sts \{ grid-column: 2; grid-row: 1;/);
  assert.match(portrait, /body\.touch #battle\.b-skl \.b-mem > \.grow\.mp \{ grid-column: 2; grid-row: 2; \}/);
  assert.match(portrait, /body\.touch #battle\.b-skl \.b-mem \.atb \{ position: absolute;/);
  // とじると 元に もどる: どの 規則も b-skl の 間 だけ（たてむきの ふだんの 規則は style.css の まま）
  for (const line of portrait.split('\n').filter((l) => /^\s+[^/@}\s]/.test(l) && l.includes('{'))) assert.match(line, /#battle\.b-skl/, line);
  // 一覧の 上の はしを 行の 上に そろえる（半分 切れた 行を 上に 出さない）
  assert.match(src('public/js/client/battle-r131.js'), /function alignRows\(m, li\)/);
  // つなぎ
  const b = src('public/js/client/battle.js');
  assert.match(b, /skillListShown\(this, view, start\);/);
  assert.match(b, /skillListHidden\(this\);/);
  assert.match(b, /this\.infoEl\.classList\.remove\('hasfav', 'fav-sortinfo'\);/);
});

test('R131U ひとこと: ★お気に入りの 一覧では「長おし：外す・並び替え」', () => {
  assert.equal(favKeyHint(true, true, true), '長おし：外す・並び替え');
  assert.equal(favKeyHint(false, true, true), 'Y：外す・並び替え');
  assert.equal(favKeyHint(true, true), '長おし：外す');
  const doc = src('docs/plan-r118-trim.md');
  assert.ok(doc.includes('R131U の 実装メモ'));
});
