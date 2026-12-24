// 第106回: コントローラーの 操作を ぜんぶの 画面で そろえる（docs/plan-r106-pad.md）
//   L・R … タブ／十字キー・左スティック … カーソル／左右（左右で えらぶ 物が ない まど）… 1画面 上・下／
//   右スティックの 上下 … プレビューを スクロール／L2・R2 … くわしい まどを 横に。
//   フィールドでは 今までどおり L は 大鳥・竜、R・R2 は 走る。キーボード・タッチは 今までどおり。
//   ほかに: 道具の 一らんの 装備品を 場所（武器・よろい・たて・頭・アクセ）でも 分ける・転職の「だれが転職する？」の 帯
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Input } from '../public/js/client/input.js';
import { ITEMS, SLOTS, SLOT_NAMES } from '../public/js/shared/data/items.js';
import { checkFile } from '../tools/kanji-check.mjs';

const src = (p) => readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');

// ───────────── コントローラー（input.js）─────────────
// にせの コントローラー（navigator.getGamepads が かえす 形。buttons[i].pressed・axes）
function withPad(fn) {
  const pressed = new Set();
  const gp = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ get pressed() { return pressed.has(i); } })) };
  const had = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [gp] }, configurable: true, writable: true });
  const x = Object.create(Input.prototype);
  Object.assign(x, { stack: [], held: new Set(), pad: { prev: {}, dir: { x: 0, y: 0 }, repeat: {}, run: false }, quickPad: 6, field: [] });
  x.fieldHandler = (a) => x.field.push(a);
  x.onStack = null;
  const press = (...bs) => {
    pressed.clear();
    for (const b of bs) pressed.add(b);
    x.update();
  };
  try {
    fn(x, press, gp);
  } finally {
    if (had) Object.defineProperty(globalThis, 'navigator', had);
    else delete globalThis.navigator;
  }
}
// まど（ListMenu の handler と おなじ 形）。とどいた 物と via を おぼえる
const win = (x) => {
  const got = [];
  const h = { onNav: (a, rep) => got.push(`${a}${rep ? '*' : ''}@${x.via}`), got };
  return h;
};

test('L・R: 窓が 出て いる 間は いつも タブ（l・r）。フィールドでは L は 大鳥・竜、R は 走る', () => {
  withPad((x, press) => {
    // フィールド（まどが ない）
    press(4); press();
    press(5);
    assert.equal(x.pad.run, true, 'R は 走る');
    press(7);
    assert.equal(x.pad.run, true, 'R2 も 走る');
    press();
    assert.deepEqual(x.field, ['ride'], 'L は 大鳥・竜（R・R2 は 何も 出さない）');
    // まど（onLR の ない まども）
    const h = win(x);
    x.stack.push(h);
    press(4); press();
    press(5); press();
    assert.deepEqual(h.got, ['l@pad', 'r@pad']);
    assert.deepEqual(x.field, ['ride'], '窓の 間は 大鳥を よばない');
  });
});

test('L2・R2: 窓の 間は l2・r2（すぐ使う ボタンが ZL の 時も 窓の 間は L2）。フィールドでは すぐ使う ボタン', () => {
  withPad((x, press) => {
    press(6); press();
    assert.deepEqual(x.field, ['quick'], 'フィールドの ZL は すぐ使う ボタン（今までどおり）');
    const h = win(x);
    x.stack.push(h);
    press(6); press();
    press(7); press();
    assert.deepEqual(h.got, ['l2@pad', 'r2@pad']);
    x.quickPad = 11;
    press(11); press();
    assert.deepEqual(h.got.slice(2), ['quick@pad'], 'R3 を すぐ使う ボタンに した 人は 今までどおり（窓では 何も しない）');
  });
});

test('右スティックの 上下: 窓の 間だけ pup・pdown（倒した ままは くりかえし）。R3 を おしこむ のとは べつ', () => {
  withPad((x, press, gp) => {
    const realNow = performance.now.bind(performance);
    let t = 1000;
    performance.now = () => t;
    try {
      gp.axes[3] = 0.9;
      press();
      assert.deepEqual(x.field, [], 'フィールドでは 何も しない');
      gp.axes[3] = 0;
      press();
      const h = win(x);
      x.stack.push(h);
      gp.axes[3] = 0.9;
      press();
      t += 100; press();
      t += 200; press();
      t += 50; press();
      gp.axes[3] = 0;
      press();
      gp.axes[3] = -0.8;
      t += 10; press();
      gp.axes[3] = 0;
      press();
      assert.deepEqual(h.got, ['pdown@pad', 'pdown*@pad', 'pdown*@pad', 'pup@pad']);
      // 左スティックは 今までどおり 十字キーと おなじ（busy の 時）
      Object.defineProperty(x, 'busy', { value: true, configurable: true });
      gp.axes[1] = 0.9;
      t += 10; press();
      gp.axes[1] = 0;
      press();
      assert.equal(h.got.at(-1), 'down@pad');
    } finally {
      performance.now = realNow;
    }
  });
});

test('決まった 並びで ない コントローラーの 初めから 倒れて いる 右スティックの 軸（トリガー など）は 使わない', () => {
  withPad((x, press, gp) => {
    const h = win(x);
    x.stack.push(h);
    gp.mapping = '';
    gp.axes[3] = -1;
    press(); press();
    assert.deepEqual(h.got, []);
  });
});

test('via: コントローラーは pad・キーボードは key・画面の ボタンは touch', () => {
  const x = Object.create(Input.prototype);
  Object.assign(x, { stack: [], held: new Set(), pad: { prev: {}, dir: { x: 0, y: 0 }, repeat: {} } });
  const h = win(x);
  x.stack.push(h);
  x.emit('left');
  x.emit('right', false, 'touch');
  assert.deepEqual(h.got, ['left@key', 'right@touch']);
  const inp = src('js/client/input.js');
  assert.match(inp, /emit\(action, repeat = false, via = this\.padTick \? 'pad' : 'key'\)/);
  assert.match(inp, /this\.emit\(dir, this\.stickNav === dir, 'touch'\);/, '画面の スティック');
  assert.match(inp, /this\.emit\(k, false, 'touch'\);/, '画面の 十字キー');
});

// ───────────── ListMenu（dom.js）─────────────
// 小さな にせの DOM（行の 高さ・まどの 高さ・スクロールが ある）
class FakeNode {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.parentElement = null;
    this.className = '';
    this.textContent = '';
    this.innerHTML = '';
    this.style = {};
    this.attrs = {};
    this.listeners = {};
    this.scrollTop = 0;
    this.scrollLeft = 0;
    const self = this;
    this.classList = {
      add: (...c) => { for (const k of c) if (!self.className.split(' ').includes(k)) self.className += ` ${k}`; },
      remove: (...c) => { self.className = self.className.split(' ').filter((k) => !c.includes(k)).join(' '); },
      toggle: (c, on) => { const has = self.className.split(' ').includes(c); if (on ?? !has) self.classList.add(c); else self.classList.remove(c); },
      contains: (c) => self.className.split(' ').includes(c),
    };
  }
  get isConnected() { return true; }
  get lastElementChild() { return this.children[this.children.length - 1] || null; }
  append(...k) { for (const n of k) { n.parentElement = this; this.children.push(n); } }
  prepend(...k) { for (const n of k) { n.parentElement = this; this.children.unshift(n); } }
  remove() { const p = this.parentElement; if (p) p.children.splice(p.children.indexOf(this), 1); this.parentElement = null; }
  addEventListener(k, f) { (this.listeners[k] ||= []).push(f); }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k] ?? null; }
  hasAttribute(k) { return k in this.attrs; }
  contains(n) { for (let e = n; e; e = e.parentElement) if (e === this) return true; return false; }
  closest() { return null; }
  querySelectorAll() { return []; }
  click() { for (const f of this.listeners.click || []) f({ stopPropagation() {} }); }
}
async function withDom(fn) {
  const keep = { document: globalThis.document, Node: globalThis.Node };
  globalThis.Node = FakeNode;
  const body = new FakeNode('body');
  globalThis.document = { createElement: (t) => new FakeNode(t), createTextNode: (t) => { const n = new FakeNode('#text'); n.textContent = t; return n; }, getElementById: () => null, body };
  try { return await fn(); } finally { globalThis.document = keep.document; globalThis.Node = keep.Node; }
}
const { ListMenu } = await import('../public/js/client/ui/dom.js');

// 画面の ならびを つける（rowH: 1行の 高さ・view: 見えて いる 行の 数・cols: 列の 数）
function layout(m, { rowH = 30, view = 4, cols = 1 } = {}) {
  const lis = m.root.children.filter((li) => li.classList.contains('item') || li.classList.contains('hdr'));
  let row = 0, col = 0;
  lis.forEach((li) => {
    if (li.classList.contains('hdr')) {
      if (col) { row++; col = 0; }
      li.offsetTop = row * rowH; li.offsetLeft = 0; li.offsetWidth = 200 * cols; li.offsetHeight = rowH; li.offsetParent = m.root;
      row++;
      return;
    }
    li.offsetParent = m.root;
    li.offsetTop = row * rowH;
    li.offsetLeft = col * 200;
    li.offsetWidth = 200;
    li.offsetHeight = rowH;
    col++;
    if (col >= cols) { col = 0; row++; }
  });
  const rows = row + (col ? 1 : 0);
  m.root.clientHeight = view * rowH;
  m.root.scrollHeight = Math.max(view, rows) * rowH;
  m.root.offsetHeight = m.root.clientHeight;
}
const inputVia = (via) => ({ via, push() {}, pop() {}, stack: [] });
const rows = (n, extra = {}) => Array.from({ length: n }, (_, i) => ({ label: `行${i}`, value: i, ...extra }));

test('左右（1れつの 一らん）: コントローラーは 1画面 上・下へ（カーソルも）。キーボードは 今までどおり', async () => {
  await withDom(() => {
    const inp = inputVia('pad');
    const m = new ListMenu(inp, { items: rows(10), back: null });
    layout(m, { view: 4 });
    m.nav('right');
    assert.equal(m.idx, 4, '1画面（4行）下へ');
    m.nav('right');
    m.nav('right');
    assert.equal(m.idx, 9, 'はしで とまる');
    m.nav('left');
    assert.equal(m.idx, 5);
    assert.ok(m.root.scrollTop !== 0, 'まども いっしょに スクロール');
    inp.via = 'key';
    m.nav('right');
    assert.equal(m.idx, 5, 'キーボードの 左右は 今までどおり（onSide が ない 窓は 何も しない）');
  });
});

test('左右に 意味の ある 所: 行の side・窓の sideKeys は コントローラーでも onSide（転職の だれ・数・音の 強さ など）', async () => {
  await withDom(() => {
    const inp = inputVia('pad');
    const side = [];
    const items = [{ label: 'だれ', value: '__who', side: true }, ...rows(8)];
    const m = new ListMenu(inp, { items, back: null, onSide: (d) => side.push(d) });
    layout(m, { view: 4 });
    m.nav('right');
    m.nav('left');
    assert.deepEqual(side, [1, -1], 'side の 行は 左右で 人を かえる');
    assert.equal(m.idx, 0);
    m.nav('down');
    m.nav('right');
    assert.deepEqual(side, [1, -1], 'ほかの 行は 1画面（onSide は よばない）');
    assert.equal(m.idx, 5);
    const k = new ListMenu(inp, { items: rows(8), back: null, sideKeys: true, onSide: (d) => side.push(d) });
    layout(k, { view: 4 });
    k.nav('left');
    assert.deepEqual(side.slice(2), [-1], 'sideKeys の 窓は 今までどおり');
  });
});

// 第107回: 2れつで スクロールする 表は「上下 … 同じ れつ・左右 … となり（はしで 1画面）」に かえた
//   （家族の 声「上下を おすと 左右に 動く」。docs/plan-r107-grid.md）。くわしくは test/pad-r107.test.js
test('2れつの 表: スクロールする 時は 上下が 同じ れつ・左右は となり（はしで 1画面）。1画面に 入る 時は 左右で となり', async () => {
  await withDom(() => {
    const inp = inputVia('pad');
    const m = new ListMenu(inp, { items: rows(20), cols: 2, back: null, onSide: () => assert.fail('タブの onSide は よばない') });
    layout(m, { view: 3, cols: 2 });
    m.nav('down');
    assert.equal(m.idx, 2, '下 … 同じ れつの 下の 行');
    m.nav('down');
    assert.equal(m.idx, 4);
    m.nav('up');
    assert.equal(m.idx, 2);
    m.nav('right');
    assert.equal(m.idx, 3, '右 … となり');
    m.nav('right');
    assert.equal(m.idx, 9, '右の れつで 右 … 1画面（3行）下の 同じ れつ');
    inp.via = 'key';
    m.nav('down');
    assert.equal(m.idx, 11, 'キーボードの 下は 今までどおり 1行（2つ）');
    // 1画面に 入る 2れつ（戦いの コマンド など）
    inp.via = 'pad';
    const c = new ListMenu(inp, { items: rows(6), cols: 2, back: null });
    layout(c, { view: 4, cols: 2 });
    c.nav('right');
    assert.equal(c.idx, 1, '右 … となり');
    c.nav('down');
    assert.equal(c.idx, 3, '下 … 今までどおり 1行');
  });
});

test('見出しの ある 一らん（お気に入り など）も はしで 左右を おすと 1画面（第107回: はしで ない 時は となり）', async () => {
  await withDom(() => {
    const inp = inputVia('pad');
    const items = [{ header: true, label: '呪文' }, ...rows(6), { header: true, label: '特技' }, ...rows(6).map((r) => ({ ...r, value: r.value + 10 }))];
    const m = new ListMenu(inp, { items, cols: 2, back: null });
    layout(m, { view: 3, cols: 2 });
    assert.equal(m.idx, 1);
    m.nav('right');
    assert.equal(m.items[m.idx].value, 1, '右 … となり');
    m.nav('right');
    assert.equal(m.items[m.idx].value, 11, '右の れつで 右 … 3行 下の 行の 右（見出しは 飛ばす）');
    m.nav('left');
    m.nav('left');
    assert.equal(m.items[m.idx].value, 0, '左の れつで 左 … 3行 上の 行の 左');
  });
});

test('L・R: コントローラーは onTab が 先・キーボードの Q・E は onLR が 先（道具の 一らん: L・R で タブ、Q・E で せつめい）', async () => {
  await withDom(() => {
    const inp = inputVia('pad');
    const got = [];
    const m = new ListMenu(inp, { items: rows(3), back: null, onTab: (d) => got.push(`tab${d}`), onLR: (d) => got.push(`lr${d}`) });
    m.nav('r');
    m.nav('l');
    inp.via = 'key';
    m.nav('r');
    assert.deepEqual(got, ['tab1', 'tab-1', 'lr1']);
    // onLR だけ（戦いの 技えらび）は どちらも onLR
    const b = new ListMenu(inputVia('pad'), { items: rows(3), back: null, onLR: (d) => got.push(`b${d}`) });
    b.nav('l');
    assert.deepEqual(got.slice(3), ['b-1']);
  });
});

test('右スティック: プレビューを スクロール（倒した ままは 少しずつ）。L2・R2: onWide', async () => {
  await withDom(() => {
    const inp = inputVia('pad');
    const pv = { scrollTop: 0, scrollHeight: 600, clientHeight: 200 };
    const wide = [];
    const m = new ListMenu(inp, { items: rows(3), back: null, preview: pv, onWide: (d) => wide.push(d) });
    m.nav('pdown');
    const one = pv.scrollTop;
    assert.ok(one >= 40, `1回め（${one}）`);
    m.nav('pdown', true);
    assert.ok(pv.scrollTop > one && pv.scrollTop - one < one, 'くりかえしは 少しずつ');
    for (let i = 0; i < 40; i++) m.nav('pdown', true);
    assert.equal(pv.scrollTop, 400, '下の はしで 止まる');
    m.nav('pup');
    assert.ok(pv.scrollTop < 400);
    assert.equal(m.idx, 0, 'カーソルは うごかない');
    m.nav('r2');
    m.nav('l2');
    assert.deepEqual(wide, [1, -1]);
  });
});

// ───────────── 画面ごと ─────────────
test('メニューの 道具: 装備品を 場所でも 分ける（武器・よろい・たて・頭・アクセ。持って いない 場所は 出さない）', () => {
  const m = src('js/client/ui/menu.js');
  const body = m.slice(m.indexOf('export function itemSlotTabs'), m.indexOf('// 敵の 強さの 名前'));
  const tabOf = m.slice(m.indexOf('export function itemTabOf'), m.indexOf('// 道具の \u306aらべかえ'));
  const itemSlotTabs = new Function('ITEMS', 'SLOTS', 'SLOT_NAMES', 'GEAR_TYPES', `${tabOf.replace('export ', '')}\n${body.replace('export ', '')}; return itemSlotTabs;`)(ITEMS, SLOTS, SLOT_NAMES, new Set(SLOTS));
  const pick = (type) => Object.keys(ITEMS).find((id) => ITEMS[id].type === type);
  const row = (id) => ({ value: id });
  const t = itemSlotTabs([row(pick('use')), row(pick('weapon')), row(pick('head')), row(pick('weapon')), row(pick('acc'))]);
  assert.deepEqual(t.map((x) => x.k), ['eq:weapon', 'eq:head', 'eq:acc'], '持って いる 場所だけ・装備の 画面の じゅん');
  assert.deepEqual(t.map((x) => x.label), [SLOT_NAMES.weapon, SLOT_NAMES.head, SLOT_NAMES.acc]);
  assert.equal(t[0].list.length, 2);
  assert.deepEqual(itemSlotTabs([row(pick('weapon')), row(pick('use'))]), [], '場所が 1つだけなら 出さない（装備品と おなじ）');
  // 装備品の うしろに ならぶ・L・R（onTab）と 左右の キー（onSide）・タップで じゅんに 回る・ならべかえ（Y）は そのまま
  assert.match(m, /const kinds = kinds0\.flatMap\(\(t\) => \(t\.k === 'equip' \? \[t, \.\.\.slotTabs\] : \[t\]\)\);/);
  assert.match(m, /onTab: kinds\.length > 1 \? \(d\) => goTab\(kinds\[\(kinds\.indexOf\(cur\) \+ d \+ kinds\.length\) % kinds\.length\]\.k\) : null,/);
  assert.match(m, /onSide: kinds\.length > 1 \? \(d\) => goTab/);
  assert.match(m, /preview: detail,/, '右スティックで せつめい');
  assert.match(m, /onY: \(\) => \{\n\s+const keys = Object\.keys\(ITEM_SORTS\);/);
  assert.match(m, /class: `btn \$\{t\.k === cur\.k \? 'sel' : ''\}\$\{t\.slot \? ' slot' : ''\}`/);
  // スマホの たてでも 字が 切れない（2行に おりかえす。1つの タブは おりかえさない）
  const css = src('js/client/ui/r35-css.js') + src('js/client/ui/r106-css.js');
  assert.match(css, /\.items-view > \.item-tabs \{[^}]*flex-wrap: wrap;/);
  assert.match(css, /\.items-view > \.item-tabs \.btn \{ white-space: nowrap; flex: none; \}/);
  // ヒント（コントローラーの 時だけ）
  assert.match(m, /g\.input\.pad\?\.on \? '右スティックの上下で、この文を動かせる' : !touch \? 'Q・Eキーで、この文を上下に動かせる' : ''/);
});

test('メニューの 特技・装備: L・R は 上の タブ・並び、L2・R2 は 種類・比べる 窓の らん', () => {
  const m = src('js/client/ui/menu.js');
  assert.match(m, /items, onSide: side, onTab: side,/, '特技: L・R で 上の タブ');
  assert.match(m, /onWide: \(d\) => goTab\(nextLearnTab\(tabs, cur\.key, d\)\),/, '覚えた技: L2・R2 で 種類');
  assert.match(m, /onSide: null,\n\s+onTab: null,/, 'お気に入りを つかんで いる 間は タブを かえない');
  const gs = src('js/client/ui/gear-screen.js');
  assert.match(gs, /onLR: onSort, onTab: onSort,\n\s+onWide: .*setView\(view \+ d\),/, '装備: L・R で 並び・L2・R2 で 強さ／効果');
  assert.match(gs, /preview: info,/, '右スティックで 比べる 表');
  assert.match(m, /preview: \(\) => this\.main,/, 'メニューの コマンド: 右の 見本');
});

test('装備の 比べる 窓: らん（両方・今だけ・もとだけ）', async () => {
  const { equipCompareHtml, EQC_VIEWS } = await import('../public/js/client/ui/equip-compare.js');
  assert.deepEqual(EQC_VIEWS.map((v) => v[0]), ['all', 'now', 'base']);
  const c = { job: 'warrior', jobs: { warrior: { lv: 1 } }, level: 5, equip: { weapon: 'wood_sword' }, seeds: {} };
  const all = equipCompareHtml(c, 'weapon', 'wood_sword', 'iron_sword');
  assert.equal(all, equipCompareHtml(c, 'weapon', 'wood_sword', 'iron_sword', 'all'), '初めは 今までどおり');
  assert.match(all, /colspan="2"/);
  const now = equipCompareHtml(c, 'weapon', 'wood_sword', 'iron_sword', 'now');
  assert.doesNotMatch(now, /eqc-b/, '今だけ … もとの らんは 出さない');
  assert.doesNotMatch(now, /colspan/);
  const base = equipCompareHtml(c, 'weapon', 'wood_sword', 'iron_sword', 'base');
  assert.doesNotMatch(base, /<td>/, 'もとだけ … 今の らんは 出さない');
  assert.match(base, /eqc-b/);
});

test('転職: 上の 帯「だれが転職する？ ◀ 名前 ▶」（タップで 前・次。一人の 時は 名前と 一言）・L・R で 人・右スティックで せつめい', () => {
  const sv = src('js/client/ui/services.js');
  assert.match(sv, /const band = el\('div', \{ class: 'win job-band' \}\);\n\s+s\.root\.insertBefore\(band, s\.body\);/);
  assert.match(sv, /onclick: \(e\) => \{ e\.stopPropagation\(\); nextWho\(d\); \}/, 'タップ・クリックで 前・次');
  assert.match(sv, /'酒場の仲間をつれていると、仲間もここで転職できる'/, '一人の 時の 一言');
  assert.match(sv, /value: '__who', cls: 'job-who', side: true/, '一番 上の 行は 左右で 人（今の まま）');
  // 第119回 R5: あいだに キーボードの Q・E（onLR）で せつめいを スクロールする 行が 入った
  assert.match(sv, /onTab: people\(\)\.length > 1 \? \(d\) => nextWho\(d\) : null,\n.*\n\s+onLR: \(d\) => main\.scrollBy\(\{ top: d \* main\.clientHeight \* 0\.7, behavior: 'smooth' \}\),\n\s+preview: main,/);
  // 人を かえても カーソルは おなじ 職業・せつめいと すがたは その 人の 物
  assert.match(sv, /const at = keep \? items\.findIndex\(\(it\) => !it\.header && it\.value === keep\) : -1;/);
  assert.match(sv, /showJob\(v && v !== '__who' \? v : target\(\)\.job\);/);
  // 第119回 R5: 左右は 一覧の 1画面（キーボードも）。せつめいは 右スティック・キーボードの Q・E（jobKeyNote。test/temple-page-r119.test.js）
  assert.match(sv, /if \(input\?\.pad\?\.on\) return '（左右で一覧を1画面ずつ動かせる。右スティックの上下で、このせつめいをスクロールできる）';/);
});

test('戦い: せつめいの 窓は 右スティック・技選びは L・R で タブ（今までどおり）', () => {
  const b = src('js/client/battle.js');
  assert.match(b, /preview: \(\) => this\.infoEl,/);
  assert.match(b, /this\.menu\.onLR = \(d\) => \{/);
  assert.match(b, /favHint\(txt, this\.touchUi\(\), !!this\.game\.input\.pad\?\.on\)/);
});

test('ボタンの 画面（padNav）: L・R は タブ・右スティックは せつめい・L2・R2 は 横・ほかの ボタンは 何も しない', () => {
  const p = src('js/client/ui/padnav.js');
  assert.match(p, /if \(clickTab\(root, a === 'l' \? -1 : 1\)\) sound\?\.\('cursor'\);/);
  assert.match(p, /if \(box\) previewScroll\(box, a === 'pup' \? -1 : 1, rep\);/);
  assert.match(p, /if \(!\['up', 'down', 'left', 'right', 'a', 'b'\]\.includes\(a\)\) return;/);
});

test('画面の 文字（使えない 漢字・文の 中の 空白）', () => {
  for (const f of ['js/client/ui/menu.js', 'js/client/ui/services.js', 'js/client/ui/dom.js', 'js/client/ui/equip-compare.js', 'js/client/ui/skillinfo.js', 'js/client/battle.js']) {
    const p = new URL(`../public/${f}`, import.meta.url).pathname;
    assert.deepEqual(checkFile(p).filter((x) => x.kind !== 'kana'), [], f);
  }
});
