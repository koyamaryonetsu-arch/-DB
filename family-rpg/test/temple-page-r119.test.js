// 第119回 R5: 星の神殿の 転職の 一覧（docs/plan-r118-trim.md の「R5の 実装メモ」）
//   家族の 声「転職時の職業一覧は前に戻して。見づらくなりました。左右コマンドで画面ごと移動できるようにして」
//   ・第118回 M9 の「段ごとに たたむ」を やめて、前の 1つの 一覧に もどした（段の 名前は えらべない 見出し）
//   ・十字キー・キーボードの ←→・コントローラーの 左右で、見えて いる 行の 数（1画面）ずつ カーソルと 一覧が 動く
//     （いちばん 上・下で 止まる。戦いの 技の 一覧〈第69回〉・コントローラーの 一らん〈第106回〉と 同じ ListMenu の pageJump）
//   ・「だれが転職する？」の 行では 今までどおり 左右で 人を かえる。せつめいの スクロールは キーボードの Q・E・右スティック
//   ・タッチは 今の まま（1回め … カーソル・同じ 行を もう1回 … 決定）
// 画面は にせの DOM で 開く（client/ui/services.js の openServiceUI → jobUI）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// 絵を かく 所は 何も しない（どの 名前でも 関数・その 関数も 自分を かえす）
const ctxStub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k in t ? t[k] : ctxStub), set: (t, k, v) => { t[k] = v; return true; }, apply: () => ctxStub });

class FakeEl {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.parentElement = null;
    this.style = { setProperty() {} };
    this.attrs = {};
    this.listeners = {};
    this.className = '';
    this.textContent = '';
    this.isConnected = true;
    this.scrollTop = 0;
    this.clientHeight = 100;
    this.scrollHeight = 100;
    this.offsetHeight = 0;
    this.scrolled = [];
    const self = this;
    this.classList = {
      add: (...c) => { for (const k of c) if (!self.className.split(' ').includes(k)) self.className += ` ${k}`; },
      remove: (...c) => { self.className = self.className.split(' ').filter((k) => !c.includes(k)).join(' '); },
      toggle: (c, on) => { const has = self.className.split(' ').includes(c); if (on ?? !has) self.classList.add(c); else self.classList.remove(c); },
      contains: (c) => self.className.split(' ').includes(c),
    };
  }
  set innerHTML(v) { if (v === '') this.children = []; this.html = v; }
  get innerHTML() { return this.html || ''; }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k] ?? null; }
  hasAttribute(k) { return k in this.attrs; }
  addEventListener(k, f) { this.listeners[k] = f; }
  removeEventListener() {}
  append(...kids) { for (const k of kids) if (k !== null && k !== undefined) { k.parentElement = this; this.children.push(k); } }
  prepend(...kids) { for (const k of kids) k.parentElement = this; this.children.unshift(...kids); }
  insertBefore(k) { k.parentElement = this; this.children.unshift(k); }
  remove() { this.isConnected = false; }
  focus() {}
  blur() {}
  scrollBy(o) { this.scrolled.push(o.top); }
  scrollIntoView() {}
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  contains() { return false; }
  getBoundingClientRect() { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; }
  get firstChild() { return this.children[0] || null; }
  get childNodes() { return this.children; }
  getContext() { return ctxStub; }
  toDataURL() { return 'data:,'; }
  get lastElementChild() { return this.children[this.children.length - 1]; }
}
globalThis.Node = FakeEl;
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [] }, configurable: true, writable: true });
const uiRoot = new FakeEl('div');
const toastBox = new FakeEl('div');
globalThis.document = {
  createElement: (t) => new FakeEl(t),
  createTextNode: (t) => ({ text: t }),
  getElementById: (id) => (id === 'ui' ? uiRoot : id === 'toast' ? toastBox : null),
  head: new FakeEl('head'),
  body: new FakeEl('body'),
  addEventListener() {},
};
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '', scrollMarginTop: '0', scrollMarginBottom: '0' });
globalThis.innerHeight = 800;
globalThis.innerWidth = 1280;
globalThis.ImageData = class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
const realInterval = setInterval;
globalThis.setInterval = (...a) => { const t = realInterval(...a); t.unref?.(); return t; };
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const { ListMenu } = await import('../public/js/client/ui/dom.js');
// menu.js から 読む（client の ui の 読みこみの じゅん。services.js を 先に 読むと casino.js の まわりで 止まる）
await import('../public/js/client/ui/menu.js');
const { openServiceUI, jobKeyNote } = await import('../public/js/client/ui/services.js');
const { newCharacter } = await import('../public/js/shared/stats.js');
const { TIER_ORDERS, TIER_NAMES, jobBodyOk } = await import('../public/js/shared/data/jobs.js');
const { gameFiles, checkFile } = await import('../tools/kanji-check.mjs');

// via: 'key'（キーボード・画面の 十字キー）か 'pad'（コントローラー）
const fakeInput = (via = 'key', { touch = false } = {}) => {
  const stack = [];
  return {
    stack, via, touch, pad: { on: via === 'pad' },
    push(h) { stack.push(h); return h; },
    pop(h) { const i = stack.lastIndexOf(h); if (i >= 0) stack.splice(i, 1); },
    emit(a, rep) { stack[stack.length - 1]?.onNav?.(a, rep); },
  };
};
function fakeGame(me, input, supports = []) {
  const sounds = [];
  return { me, input, sounds, party: supports.length ? { supports } : null, audio: { sfx: (x) => sounds.push(x) }, field: {} };
}
function hero() {
  return newCharacter({ id: 'h1', name: 'ソラ', job: 'warrior', look: { body: 0 } });
}
const mate = () => ({ ...newCharacter({ id: 'npc_mina', name: 'ミーナ', job: 'mage', look: { body: 1 } }), kind: 'npc', owner: 'h1', key: 'npc_mina' });

// 画面の ならび（1行 rowH・見えて いる 行 view）。ListMenu の 行（見出しも 1行）に 高さを つける
function layout(m, { rowH = 30, view = 6 } = {}) {
  m.root.children.forEach((li, row) => Object.assign(li, { offsetParent: m.root, offsetTop: row * rowH, offsetLeft: 0, offsetWidth: 200, offsetHeight: rowH }));
  m.root.clientHeight = view * rowH;
  m.root.scrollHeight = m.root.children.length * rowH;
  m.root.offsetHeight = m.root.clientHeight;
}
// 神殿を 開いて、一覧（ListMenu）を とる
function openTemple(via = 'key', opts = {}) {
  const input = fakeInput(via, opts);
  const g = fakeGame(opts.me || hero(), input, opts.supports || []);
  const done = openServiceUI(g, 'jobChange');
  const h = input.stack[input.stack.length - 1];
  assert.ok(h?.menu instanceof ListMenu, '一覧が 出る');
  return { g, input, m: h.menu, done };
}
const rowsOf = (m) => m.items.filter((x) => !x.header);

test('もどした 一覧: 1つの 一覧で 段の 名前は えらべない 見出し（たたむ 行・tap1 は ない）。ならびは 前と 同じ', () => {
  const { m, done, g } = openTemple();
  const c = g.me;
  // 前（第117回まで）と 同じ 形を 作る
  const want = [];
  TIER_ORDERS.forEach((all, tier) => {
    const order = all.filter((j) => jobBodyOk(j, c.look));
    if (!order.length) return;
    want.push(`#${tier ? TIER_NAMES[tier] : TIER_NAMES[0]}`);
    // 見た ことの ない 超級職より 上は ？？？（数だけ）
    for (const j of order) if (m.items.some((x) => x.value === j)) want.push(j);
  });
  const got = m.items.filter((x) => x.header || x.value !== '__secret').map((x) => (x.header ? `#${x.label.replace(/（.*$/, '')}` : x.value));
  assert.deepEqual(got, want);
  assert.equal(m.items[0].header, true, 'いちばん 上は 基本職の 見出し');
  assert.equal(m.items[0].label, '基本職');
  assert.match(m.items.find((x) => x.header && x.label.startsWith('上級職')).label, /^上級職（なれる \d+\/\d+）$/);
  assert.ok(m.items.every((x) => !x.tap1 && !String(x.value).startsWith('__tier')), '段を たたむ 行は ない');
  assert.ok(m.items.some((x) => x.value === '__secret'), 'ひみつの 職業は ？？？');
  assert.equal(m.current.value, TIER_ORDERS[0][0], 'はじめの カーソルは いちばん 上の 職業（前と 同じ）');
  m.onCancel();
  return done;
});

test('キーボード・十字キーの ←→: 見えて いる 行の 数だけ カーソルが とび、一覧も スクロール。いちばん 上・下で 止まる', () => {
  const { m, g, done } = openTemple('key');
  layout(m, { view: 6 });
  const start = m.idx;
  m.nav('right');
  assert.equal(m.idx, start + 6, '1画面（6行）下へ');
  assert.equal(m.root.scrollTop, 6 * 30, '一覧も 6行 スクロール');
  m.nav('left');
  assert.equal(m.idx, start, 'もどる');
  m.nav('left');
  assert.equal(m.idx, start, 'いちばん 上で 止まる');
  assert.equal(g.sounds.at(-1), 'buzz');
  for (let k = 0; k < 200; k++) m.nav('right');
  const last = m.items.length - 1;
  assert.equal(m.idx, last, 'いちばん 下で 止まる');
  // 上下は 今までどおり 1行（見出しは とばす）
  m.nav('up');
  let prev = last - 1;
  while (m.items[prev].header) prev--;
  assert.equal(m.idx, prev);
  // せつめいは キーボードの 左右では 動かない（Q・E で 動く）
  const main = m.root.parentElement.parentElement.children.find((x) => x.className.includes('main'));
  assert.ok(main, 'せつめいの まど');
  assert.deepEqual(main.scrolled, [], '←→ で せつめいは 動かない');
  m.nav('r');
  m.nav('l');
  assert.equal(main.scrolled.length, 2, 'Q・E で せつめいを スクロール');
  assert.ok(main.scrolled[0] > 0 && main.scrolled[1] < 0);
  m.onCancel();
  return done;
});

test('コントローラーの 左右（十字・スティック）も 1画面。L・R は 人（仲間が いる 時）・右スティックは せつめい', () => {
  const { m, done, g } = openTemple('pad', { supports: [mate()] });
  layout(m, { view: 5 });
  assert.equal(m.items[0].value, '__who', 'だれが転職する？の 行');
  assert.equal(m.current.value, '__who');
  // だれの 行では 左右で 人を かえる（今までどおり）
  m.nav('right');
  assert.equal(m.current.value, '__who', 'だれの 行の まま');
  assert.match(m.items[0].html, /ミーナ/, '右で 次の 人');
  assert.ok(m.input.via === 'pad' && g.me.name === 'ソラ');
  // 人を かえると 一覧を 作りなおす（行の 高さを また つける）
  layout(m, { view: 5 });
  // 下の 行へ → 左右で 1画面
  m.nav('down');
  const at = m.idx;
  m.nav('right');
  assert.equal(m.idx, at + 5, '1画面（5行）下へ');
  m.nav('left');
  assert.equal(m.idx, at);
  m.nav('left');
  assert.equal(m.idx, 0, 'いちばん 上（だれの 行）で 止まる');
  m.onCancel();
  return done;
});

test('だれの 行の 左右は 人を かえる（キーボードも）。ほかの 行の 左右は 1画面で 人は かわらない', () => {
  const { m, done } = openTemple('key', { supports: [mate()] });
  layout(m, { view: 5 });
  const name = () => m.items[0].html;
  assert.match(name(), /ソラ/);
  m.nav('right');
  assert.match(name(), /ミーナ/, '右で 次の 人');
  m.nav('left');
  assert.match(name(), /ソラ/, '左で 前の 人');
  m.nav('down');
  m.nav('right');
  assert.match(name(), /ソラ/, 'ほかの 行では 人は かわらない');
  assert.ok(m.idx > 1);
  m.onCancel();
  return done;
});

test('タッチ: 今の まま（1回め … カーソルだけ・同じ 行を もう1回 … 決定）。行の 高さ・見た目も 前と 同じ（job-in・job-tier の CSS は ない）', async () => {
  const { m, done } = openTemple('key', { touch: true });
  let asked = 0;
  // 決定すると「〜に転職する？」の まどが 出る（ここでは 数だけ みる）
  const keep = m.onSelect;
  m.onSelect = (it) => { asked++; return keep; };
  const i = m.items.findIndex((x) => !x.header && !x.disabled && x.value !== m.current.value);
  m.tap(i, {});
  assert.equal(m.idx, i, '1回めは カーソル');
  assert.equal(asked, 0);
  m.tap(i, {});
  assert.equal(asked, 1, '2回めで 決定');
  m.onSelect = keep;
  // 第119回 R6: r118-css.js は M1 を もどした ので ファイルごと けした（ある 時は 神殿の 段の CSS が ない こと）
  const cssUrl = new URL('../public/js/client/ui/r118-css.js', import.meta.url);
  const css = fs.existsSync(cssUrl) ? fs.readFileSync(cssUrl, 'utf8') : '';
  assert.doesNotMatch(css, /job-tier|job-in|job-work-h/);
  m.onCancel();
  await done;
});

test('せつめいの 終わりの 一言: 左右で 1画面・せつめいの スクロールの しかた（キーボード … Q・E・コントローラー … 右スティック）', () => {
  assert.equal(jobKeyNote({ pad: { on: true } }), '（左右で一覧を1画面ずつ動かせる。右スティックの上下で、このせつめいをスクロールできる）');
  assert.equal(jobKeyNote({ pad: { on: false }, touch: false }), '（十字キーの左右で一覧を1画面ずつ動かせる。Q・Eキーで、このせつめいをスクロールできる）');
  assert.equal(jobKeyNote({ pad: { on: false }, touch: true }), '（十字キーの左右で、一覧を1画面ずつ動かせる）');
  const s = src('public/js/client/ui/services.js');
  assert.doesNotMatch(s, /十字キーの左右で、このせつめいをスクロールできる/, '前の 一言は ない');
  assert.match(s, /onSide: \(d\) => \{\n\s+if \(menu\.current\?\.value === '__who'\) return nextWho\(d\);\n\s+menu\.pageJump\(d\);\n\s+\},/);
  assert.match(s, /'コントローラー：L・Rで人を変える・左右で1画面・右スティックでせつめい'/);
});

test('M9 の しくみは のこって いない（job-tier-view.js・tap1）。文字は 使える 漢字だけ', () => {
  assert.ok(!fs.existsSync(new URL('../public/js/shared/job-tier-view.js', import.meta.url)));
  assert.doesNotMatch(src('public/js/client/ui/dom.js'), /it\.tap1/);
  const s = src('public/js/client/ui/services.js');
  assert.doesNotMatch(s, /templeTiers|tierOpenByDefault|toggleTier|__tier/);
  const full = gameFiles().find((x) => x.endsWith('/public/js/client/ui/services.js'));
  assert.deepEqual(checkFile(full), []);
});
