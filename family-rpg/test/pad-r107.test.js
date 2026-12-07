// 第107回: 呪文・技の 画面の コントローラー操作と ひらめき技の 見せ方（docs/plan-r107-grid.md）
//   1. L・R で 7つの タブ（覚えた技〈種類で見る〉→ 覚えた技〈職業で見る〉→ 回復 → 回復以外 → お気に入り → ひらめき → 合体技）
//   2. 2れつ いじょうで スクロールする 表（覚えた技・お気に入り・戦いの 技えらび など）: 上下 … 同じ れつ・左右 … となり・
//      左はしで 左 … 1画面 上・右はしで 右 … 1画面 下（同じ れつ。はしの 行で とまる）
//   3. お気に入りを つかんで 動かす 時: 上下 … 上・下の 行と 入れかえ・左右 … となりと 入れかえ
//   4. ひらめき技の 3つの 段の 色（ひらめいた・もうすぐ・回数を 重ねる）と「あと○回」
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { moveInGrid } from '../public/js/shared/skill-sort.js';
import { learnedAbilities } from '../public/js/shared/stats.js';
import { checkFile } from '../tools/kanji-check.mjs';

const src = (p) => readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');

// ───────────── 小さな にせの DOM（行の 高さ・まどの 高さ・スクロール・クラスで さがす）─────────────
class FakeNode {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.parentElement = null;
    this.className = '';
    this._text = '';
    this.innerHTML = '';
    const st = {};
    st.setProperty = (k, v) => { st[k] = v; };
    this.style = st;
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
  get textContent() { return this._text + this.children.map((k) => k.textContent).join(''); }
  set textContent(t) { this._text = String(t); this.children = []; }
  get isConnected() { return true; }
  get lastElementChild() { return this.children[this.children.length - 1] || null; }
  append(...k) { for (const n of k) { if (n.parentElement) n.remove(); n.parentElement = this; this.children.push(n); } }
  prepend(...k) { for (const n of k) { n.parentElement = this; this.children.unshift(n); } }
  insertBefore(n, ref) { n.parentElement = this; const i = this.children.indexOf(ref); this.children.splice(i < 0 ? this.children.length : i, 0, n); }
  remove() { const p = this.parentElement; if (p) p.children.splice(p.children.indexOf(this), 1); this.parentElement = null; }
  addEventListener(k, f) { (this.listeners[k] ||= []).push(f); }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k] ?? null; }
  hasAttribute(k) { return k in this.attrs; }
  contains(n) { for (let e = n; e; e = e.parentElement) if (e === this) return true; return false; }
  closest() { return null; }
  all() { return this.children.flatMap((k) => [k, ...k.all()]); }
  // '.a.b' の 形だけ
  matches(sel) { return sel.split('.').filter(Boolean).every((c) => this.classList.contains(c)); }
  querySelectorAll(sel) { return this.all().filter((n) => n.matches(sel)); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  click() { for (const f of this.listeners.click || []) f({ stopPropagation() {} }); }
}
async function withDom(fn) {
  const keep = { document: globalThis.document, Node: globalThis.Node, localStorage: globalThis.localStorage, raf: globalThis.requestAnimationFrame };
  globalThis.Node = FakeNode;
  const body = new FakeNode('body');
  globalThis.document = { createElement: (t) => new FakeNode(t), createTextNode: (t) => { const n = new FakeNode('#text'); n.textContent = t; return n; }, getElementById: () => null, body, head: new FakeNode('head') };
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  globalThis.requestAnimationFrame = () => 0;
  try { return await fn(); } finally {
    globalThis.document = keep.document;
    globalThis.Node = keep.Node;
    globalThis.localStorage = keep.localStorage;
    globalThis.requestAnimationFrame = keep.raf;
  }
}
const { ListMenu } = await import('../public/js/client/ui/dom.js');
const { FieldMenu, skillTopKeys } = await import('../public/js/client/ui/menu.js');
const { hiraRow, hiraTier, hiraReqState, HIRA_LEGEND_HTML, HIRA_CSS } = await import('../public/js/client/ui/hira-view.js');

// 画面の ならびを つける（rowH: 1行の 高さ・view: 見えて いる 行の 数・cols: 列の 数）
function layout(m, { rowH = 30, view = 4, cols = 1 } = {}) {
  const lis = m.root.children.filter((li) => li.classList.contains('item') || li.classList.contains('hdr'));
  let row = 0, col = 0;
  lis.forEach((li) => {
    if (li.classList.contains('hdr')) {
      if (col) { row++; col = 0; }
      Object.assign(li, { offsetTop: row * rowH, offsetLeft: 0, offsetWidth: 200 * cols, offsetHeight: rowH, offsetParent: m.root });
      row++;
      return;
    }
    Object.assign(li, { offsetTop: row * rowH, offsetLeft: col * 200, offsetWidth: 200, offsetHeight: rowH, offsetParent: m.root });
    col++;
    if (col >= cols) { col = 0; row++; }
  });
  const rows = row + (col ? 1 : 0);
  m.root.clientHeight = view * rowH;
  m.root.scrollHeight = Math.max(view, rows) * rowH;
  m.root.offsetHeight = m.root.clientHeight;
}
const inputVia = (via) => ({ via, push() {}, pop() {}, stack: [], pad: { on: via === 'pad' } });
const rows = (n) => Array.from({ length: n }, (_, i) => ({ label: `行${i}`, value: i }));

// ───────────── 1. L・R で 7つの タブ ─────────────
test('呪文・技の 上の タブの じゅん: 覚えた技（種類）→ 覚えた技（職業）→ 回復 → 回復以外 → お気に入り → ひらめき → 合体技（かんたん表示は 見方なしの 6つ）', () => {
  assert.deepEqual(skillTopKeys(false), ['list:kind', 'list:job', 'heal', 'other', 'fav', 'combo', 'dual']);
  assert.deepEqual(skillTopKeys(true), ['list', 'heal', 'other', 'fav', 'combo', 'dual']);
});

// にせの メニュー（FieldMenu の skillsView を そのまま 動かす）
function fakeMenu(c, via = 'pad') {
  const fm = Object.create(FieldMenu.prototype);
  fm.game = { input: { ...inputVia(via), touch: false }, me: c, field: { map: { kind: 'field' } }, party: null, net: { send() {} }, audio: { sfx() {} } };
  fm.charOf = () => c;
  fm.main = null;
  fm.views = [];
  fm.focusSub = (node) => { fm.node = node; fm.views.push(fm.topKey()); };
  fm.reSkills = () => fm.focusSub(fm.skillsView(true, 'self'));
  fm.topKey = () => {
    const v = fm.learnPref().view === 'job' ? 'job' : 'kind';
    return fm.skillMode === 'list' ? `list:${v}` : fm.skillMode;
  };
  return fm;
}
const heroChar = () => ({
  id: 'c1', name: 'ソラ', job: 'hero', level: 40, hp: 200, mp: 150, maxHp: 200, maxMp: 150,
  jobs: { hero: { lv: 30 }, warrior: { lv: 20 }, mage: { lv: 20 }, priest: { lv: 15 } },
  skillUse: { daichi: 15, mera: 15, seiken: 10, hoimi: 3 }, hirameki: ['kaen_senpu'], favorites: [], equip: {}, seeds: {}, flags: {},
});

test('L・R（コントローラー）: 7つを じゅんに 回る（はしから 反対の はしへ）。見方は 覚えた技の タブの 中で かわる', async () => {
  await withDom(() => {
    const c = heroChar();
    const fm = fakeMenu(c);
    fm.skillMode = 'list';
    fm.focusSub(fm.skillsView(true, 'self'));
    assert.equal(fm.views[0], 'list:kind');
    for (let i = 0; i < 7; i++) fm.sub.nav('r');
    assert.deepEqual(fm.views, ['list:kind', 'list:job', 'heal', 'other', 'fav', 'combo', 'dual', 'list:kind']);
    fm.sub.nav('l');
    assert.equal(fm.views.at(-1), 'dual', 'L … 1つ もどる（はしから 反対の はしへ）');
    fm.sub.nav('r');
    fm.sub.nav('r');
    assert.equal(fm.views.at(-1), 'list:job');
    // 覚えた技（職業で見る）の 時は 下の 帯も 職業で見る
    assert.equal(fm.node.querySelector('.lv-now').textContent, '職業で見る');
    fm.sub.nav('l');
    assert.equal(fm.views.at(-1), 'list:kind');
    assert.equal(fm.node.querySelector('.lv-now').textContent, '種類で見る');
    // L2・R2 は 今までどおり 種類（職業）の タブ（上の タブは かえない）
    const before = fm.views.length;
    fm.sub.nav('r2');
    assert.equal(fm.views.at(-1), 'list:kind');
    assert.ok(fm.views.length > before, '種類の タブが かわって つくりなおし');
    // Y で 見方（今のまま）
    fm.sub.nav('y');
    assert.equal(fm.views.at(-1), 'list:job');
  });
});

test('上の タブ: 「覚えた技」の 中に 見方の 2つ（種類・職業）。タップ・クリックでも 7つを えらべる', async () => {
  await withDom(() => {
    const c = heroChar();
    const fm = fakeMenu(c, 'touch');
    fm.skillMode = 'heal';
    fm.focusSub(fm.skillsView(true, 'self'));
    const head = () => fm.node.querySelector('.sk-head');
    const group = head().querySelector('.sk-learn-tab');
    assert.ok(group, '覚えた技の タブの まとまり');
    assert.equal(group.getAttribute('role'), 'group');
    const vs = group.querySelectorAll('.slt-v');
    assert.deepEqual(vs.map((b) => b.textContent), ['種類', '職業']);
    assert.ok(!group.classList.contains('sel'), '回復の 時は 覚えた技は えらんで いない');
    vs[1].click();
    assert.equal(fm.views.at(-1), 'list:job', '「職業」を おすと 覚えた技（職業で見る）');
    const g2 = head().querySelector('.sk-learn-tab');
    assert.ok(g2.classList.contains('sel'));
    assert.deepEqual(g2.querySelectorAll('.slt-v').map((b) => b.classList.contains('sel')), [false, true]);
    g2.querySelectorAll('.slt-v')[0].click();
    assert.equal(fm.views.at(-1), 'list:kind');
    // ほかの タブ（6つの ボタン と 1つの まとまり ＝ 7つ）
    const tops = [...head().children[0].children];
    assert.equal(tops.length, 6);
    assert.equal(vs.length + tops.filter((b) => !b.classList.contains('sk-learn-tab')).length, 7, '見方の 2つ＋ほかの 5つ');
    tops.find((b) => b.textContent === 'ひらめき').click();
    assert.equal(fm.views.at(-1), 'combo');
    // 見方の ボタンは 上の タブへ うつした（下の 帯は 今の 見方の 名前だけ）
    fm.skillMode = 'list';
    fm.focusSub(fm.skillsView(true, 'self'));
    assert.equal(fm.node.querySelectorAll('.lv-v').length, 0);
  });
});

test('キーボード: ◀ ▶（左右の はし）の 上の タブも 同じ 7つ・Q・E は 今までどおり 種類', async () => {
  await withDom(() => {
    const c = heroChar();
    const fm = fakeMenu(c, 'key');
    fm.skillMode = 'heal';
    fm.focusSub(fm.skillsView(true, 'self'));
    fm.sub.nav('left');
    assert.equal(fm.views.at(-1), 'list:job', '回復の 左は 覚えた技（職業で見る）');
    fm.sub.nav('l');
    assert.equal(fm.views.at(-1), 'list:job', 'Q（L）は 種類（職業）の タブ（上の タブは かえない）');
  });
});

test('かんたん表示: 見方の タブは 出さない（6つ）', async () => {
  await withDom(() => {
    const c = { ...heroChar(), menuView: 'simple' };
    const fm = fakeMenu(c);
    fm.skillMode = 'list';
    fm.focusSub(fm.skillsView(true, 'self'));
    assert.equal(fm.node.querySelector('.sk-learn-tab'), null);
    for (let i = 0; i < 6; i++) fm.sub.nav('r');
    assert.deepEqual(fm.views, ['list:kind', 'heal', 'other', 'fav', 'combo', 'dual', 'list:kind']);
  });
});

// ───────────── 2. 2れつの 表 ─────────────
test('2れつで スクロールする 表（覚えた技・お気に入り など）: 上下 … 同じ れつ・左右 … となり・はしで 1画面（同じ れつ・はしの 行で とまる）', async () => {
  await withDom(() => {
    const inp = inputVia('pad');
    // 9こ（さいごの 行は 左だけ）・2行 見える
    const m = new ListMenu(inp, { items: rows(9), cols: 2, back: null });
    layout(m, { view: 2, cols: 2 });
    m.nav('right');
    assert.equal(m.idx, 1, '右 … となり');
    m.nav('down');
    assert.equal(m.idx, 3, '下 … 右の れつの まま');
    m.nav('down');
    m.nav('down');
    assert.equal(m.idx, 7);
    m.nav('down');
    assert.equal(m.idx, 8, '右の れつが ない 行へ 下 … 左の れつへ');
    m.nav('down');
    assert.equal(m.idx, 0, 'いちばん 下で 下 … いちばん 上へ（今までの 上下と おなじ）');
    m.nav('up');
    assert.equal(m.idx, 8, 'いちばん 上で 上 … いちばん 下へ');
    // 右はしで 右 … 1画面（2行）下の 右
    m.idx = 1;
    m.root.scrollTop = 0;
    m.nav('right');
    assert.equal(m.idx, 5, '右の れつで 右 … 2行 下の 右');
    assert.equal(m.root.scrollTop, 60, 'まども 1画面 下へ');
    m.nav('right');
    assert.equal(m.idx, 7, 'さいごの 行に 右が ない … 右の ある いちばん 下の 行で とまる');
    m.nav('right');
    assert.equal(m.idx, 7, 'それ いじょう 下へ 動けない … とまる');
    // 左はしで 左 … 1画面 上の 左
    m.nav('left');
    assert.equal(m.idx, 6, '左 … となり');
    m.nav('left');
    assert.equal(m.idx, 2, '左の れつで 左 … 2行 上の 左');
    m.nav('left');
    assert.equal(m.idx, 0);
    m.nav('left');
    assert.equal(m.idx, 0, 'いちばん 上で とまる');
  });
});

test('3れつの 表（戦いの コマンドの 数 3）: 上下 … 同じ れつ・左右 … となり・はしで 1画面', async () => {
  await withDom(() => {
    const m = new ListMenu(inputVia('pad'), { items: rows(14), cols: 3, back: null });
    layout(m, { view: 2, cols: 3 });
    m.nav('right');
    m.nav('down');
    assert.equal(m.idx, 4, 'まん中の れつの まま 下');
    m.nav('right');
    assert.equal(m.idx, 5);
    m.nav('right');
    assert.equal(m.idx, 11, '右はしで 右 … 2行 下の 右');
    m.nav('down');
    assert.equal(m.idx, 13, '右の れつが ない さいごの 行 … いちばん ちかい 物（まん中）');
  });
});

test('戦いの 技えらび（cols 1 で CSS の 2れつ・お気に入り★の タブも）: 見えて いる ならびで 同じ 動き。キーボードは 今までどおり', async () => {
  await withDom(() => {
    const inp = inputVia('pad');
    const side = [];
    const m = new ListMenu(inp, { items: rows(12), back: null, list: true, tapConfirm: true, onSide: (d) => side.push(d) });
    layout(m, { view: 3, cols: 2 });
    m.nav('down');
    assert.equal(m.idx, 2, '下 … 同じ れつ');
    m.nav('right');
    assert.equal(m.idx, 3, '右 … となり');
    m.nav('right');
    assert.equal(m.idx, 9, '右の れつで 右 … 3行 下の 右');
    assert.deepEqual(side, [], 'コントローラーは onSide（キーボードの 1画面）を よばない');
    inp.via = 'key';
    m.nav('right');
    assert.deepEqual(side, [1], 'キーボードの 右の はしは 今までどおり onSide（戦いは pageJump）');
    m.nav('up');
    assert.equal(m.idx, 7, 'キーボードの 上は 今までどおり 1行');
  });
});

test('見出しの ある 2れつ（お気に入り・かんたん表示）: 上下は 同じ れつ（見出しを とばす）・左右は となり・はしで 1画面', async () => {
  await withDom(() => {
    const items = [{ header: true, label: '呪文' }, ...rows(5), { header: true, label: '特技' }, ...rows(6).map((r) => ({ ...r, value: r.value + 10 }))];
    const m = new ListMenu(inputVia('pad'), { items, cols: 2, back: null });
    layout(m, { view: 3, cols: 2 });
    const v = () => m.items[m.idx].value;
    m.nav('right');
    assert.equal(v(), 1);
    m.nav('down');
    assert.equal(v(), 3, '右の れつの まま');
    m.nav('down');
    assert.equal(v(), 4, '呪文の さいごの 行は 左だけ … 左へ');
    m.nav('down');
    assert.equal(v(), 10, '見出しを とばして 特技の 行');
    m.nav('right');
    m.nav('right');
    assert.equal(v(), 15, '右の れつで 右 … 3行 下（その 行の 右）');
  });
});

test('1画面に 入る 2れつ（戦いの コマンド・ねらう 相手）は 今までどおり: 左右 … となり（読む じゅん）・上下 … 1行', async () => {
  await withDom(() => {
    const m = new ListMenu(inputVia('pad'), { items: rows(6), cols: 2, back: null });
    layout(m, { view: 4, cols: 2 });
    m.nav('right');
    assert.equal(m.idx, 1);
    m.nav('right');
    assert.equal(m.idx, 2, '右の れつで 右 … つぎの 行の 左（今までどおり）');
    m.nav('down');
    assert.equal(m.idx, 4);
    // 数が 半ぱ（さいごの 行は 左だけ）: 右の れつで 下 … 左の れつへ（前は いちばん 上へ もどって いた）
    const o = new ListMenu(inputVia('pad'), { items: rows(5), cols: 2, back: null });
    layout(o, { view: 4, cols: 2 });
    o.idx = 3;
    o.nav('down');
    assert.equal(o.idx, 4);
    o.nav('down');
    assert.equal(o.idx, 0, 'いちばん 下で 下 … いちばん 上へ');
    o.idx = 1;
    o.nav('up');
    assert.equal(o.idx, 4, 'いちばん 上で 上 … いちばん 下の 行（右が ない ので 左）');
  });
});

test('1れつの 一らんの 左右は 今までどおり 1画面', async () => {
  await withDom(() => {
    const m = new ListMenu(inputVia('pad'), { items: rows(10), back: null });
    layout(m, { view: 4 });
    m.nav('right');
    assert.equal(m.idx, 4);
    m.nav('down');
    assert.equal(m.idx, 5);
  });
});

// ───────────── 3. お気に入りを つかんで 動かす ─────────────
test('お気に入りを つかんで 動かす: 上下 … 上・下の 行と 入れかえ（よこに 動かない）・左右 … となりと 入れかえ', () => {
  const ids = ['a', 'b', 'c', 'd', 'e'];
  // 上の 行で 上 … とまる（前は 右の れつで 上を おすと 左の 技と 入れかわった）
  assert.equal(moveInGrid(ids, 1, 'up', 2), null);
  assert.equal(moveInGrid(ids, 0, 'up', 2), null);
  // 下の 行が ない（さいごの 行）… とまる（前は となりと 入れかわった）
  assert.equal(moveInGrid(['a', 'b', 'c', 'd'], 2, 'down', 2), null);
  assert.equal(moveInGrid(ids, 4, 'down', 2), null);
  // 下の 行に 同じ れつが ない … その 行の さいごの 技と
  assert.deepEqual(moveInGrid(ids, 3, 'down', 2), { ids: ['a', 'b', 'c', 'e', 'd'], pos: 4 });
  assert.deepEqual(moveInGrid(ids, 3, 'up', 2), { ids: ['a', 'd', 'c', 'b', 'e'], pos: 1 });
  // 左右 … となり
  assert.deepEqual(moveInGrid(ids, 1, 'left', 2), { ids: ['b', 'a', 'c', 'd', 'e'], pos: 0 });
  assert.deepEqual(moveInGrid(ids, 1, 'right', 2), { ids: ['a', 'c', 'b', 'd', 'e'], pos: 2 });
  assert.equal(moveInGrid(ids, 4, 'right', 2), null);
  // 3れつ
  assert.deepEqual(moveInGrid(ids, 4, 'up', 3).pos, 1);
  assert.deepEqual(moveInGrid(ids, 2, 'down', 3).pos, 4, '下の 行に 3れつめが ない … その 行の さいごの 技と');
});

test('お気に入りを つかんでいる 間の 十字キーは moveGrab（コントローラーでも ListMenu の 2れつの 動きを 通らない）', () => {
  const m = src('js/client/ui/menu.js');
  assert.match(m, /m\.nav = \(a\) => \{\n\s+if \(a === 'a'\) return endGrab\(true\);\n\s+if \(a === 'b'\) return endGrab\(false\);\n\s+if \(\['up', 'down', 'left', 'right'\]\.includes\(a\)\) moveGrab\(a\);/);
  assert.match(m, /const r = gg && moveInGrid\(gg\.ids, gg\.pos, dir, cols\);/);
});

// ───────────── 4. ひらめき技の 色分け ─────────────
test('ひらめき: 3つの 段（ひらめいた・もうすぐ・回数を 重ねる）と 条件の 色（たりた・あと少し・まだ）・「あと○回」', () => {
  const c = heroChar();
  const known = new Set(learnedAbilities(c));
  assert.ok(known.has('kaen_senpu'));
  assert.equal(hiraTier(c, 'kaen_senpu', known), 'got');
  assert.equal(hiraTier(c, 'mahouken', known), 'near', '大地斬 15/15・メラ 15/15');
  assert.equal(hiraTier(c, 'senka', known), 'grow');
  assert.equal(hiraReqState(10, 10), 'ok');
  assert.equal(hiraReqState(5, 10), 'half', '半分 いじょう');
  assert.equal(hiraReqState(4, 10), 'low');
  // もうすぐ: 金色（行の クラス）・札・「あと」は 出さない
  const near = hiraRow(c, 'mahouken', known);
  assert.match(near.cls, /hira-near/);
  assert.match(near.html, /<span class="tag gold">もうすぐ！<\/span>/);
  assert.doesNotMatch(near.html, /あと/);
  assert.match(near.html, /<span class="nm">？？？？<\/span>/);
  // 回数を 重ねる: うすい 色・条件は 1つずつ
  const grow = hiraRow(c, 'senka', known);
  assert.match(grow.cls, /hira-grow/);
  assert.doesNotMatch(grow.html, /もうすぐ/);
  assert.match(grow.html, /<span class="hq hq-half">[^<]+ 10\/15回（あと5回）<\/span>/);
  assert.match(grow.html, /<span class="hq hq-low">[^<]+ 3\/15回（あと12回）<\/span>/);
  // 名前を まだ 出さない 条件（使った ことが ない 技）は「？？？ ?/n回」（あと は 出さない）
  const c2 = { ...c, skillUse: { seiken: 15 } };
  const g2 = hiraRow(c2, 'senka', new Set(learnedAbilities(c2)));
  assert.match(g2.html, /<span class="hq hq-ok">[^<]+ 15\/15回<\/span>/, 'たりた … みどり');
  // ひらめいた: 今までどおり（みどりの 札・名前）
  const got = hiraRow(c, 'kaen_senpu', known, { brief: 'せつめい' });
  assert.match(got.html, /<span class="tag good">ひらめいた<\/span>/);
  assert.doesNotMatch(got.html, /hq-/);
  assert.match(got.html, /せつめい/);
  // 色は テーマの 色
  assert.match(HIRA_CSS, /\.hq-ok \{ color: var\(--good\); \}/);
  assert.match(HIRA_CSS, /\.hq-half \{ color: var\(--accent\); \}/);
  assert.match(HIRA_CSS, /\.menu \.item\.sk-row\.locked\.hira-near \.nm, \.combo-row\.hira-near \.nm \{ color: var\(--accent\); \}/);
  assert.match(HIRA_CSS, /\.menu \.item\.sk-row\.locked\.hira-grow \.nm, \.combo-row\.hira-grow \.nm \{ color: var\(--muted\); \}/);
  assert.match(HIRA_LEGEND_HTML, /金色<\/span>…もうすぐひらめく/);
});

test('ひらめきの タブ（画面）: 色の 見方の 1行・行の クラス', async () => {
  await withDom(() => {
    const c = heroChar();
    const fm = fakeMenu(c);
    fm.skillMode = 'combo';
    fm.focusSub(fm.skillsView(true, 'self'));
    assert.ok(fm.node.querySelector('.hira-legend'), '色の 見方');
    const its = fm.sub.items;
    const cls = (id) => its.find((it) => it.value === id)?.cls || '';
    assert.match(cls('kaen_senpu'), /hira-got/);
    assert.match(cls('mahouken'), /hira-near locked/);
    assert.match(cls('senka'), /hira-grow locked/);
  });
});

// ───────────── ヒント・文字 ─────────────
test('ヒント: 呪文・技の L・R に 見方も・2れつの 表は 左右で となり（はしで 1画面）', () => {
  const m = src('js/client/ui/menu.js');
  assert.match(m, /const PAD_GRID_HINT = '左右でとなり（はしで1画面）';/);
  assert.match(m, /text: `コントローラー：L・Rで上のタブと見方・L2・R2で種類・Yで見方・\$\{PAD_GRID_HINT\}`/);
  assert.match(m, /`コントローラー：L・Rでタブ・\$\{mode === 'fav' \? PAD_GRID_HINT : '左右で1画面'\}`/);
  assert.match(m, /`今の職業の技が先（強い技が上）・L・Rで上のタブ・\$\{PAD_GRID_HINT\}`/);
  const b = src('js/client/ui/skillinfo.js');
  // 第114回 A1班: L・R は ★お気に入り → ほかの技の 種類 と 回る
  assert.match(b, /L・Rでお気に入り・ほかの技・左右でとなり（はしで1画面）・右スティックでせつめい/, '戦いの 技の せつめいの 終わり');
});

test('画面の 文字（使えない 漢字・文の 中の 空白）', () => {
  for (const f of ['js/client/ui/menu.js', 'js/client/ui/dom.js', 'js/client/ui/hira-view.js', 'js/client/ui/r107-css.js', 'js/client/ui/skillinfo.js']) {
    const p = new URL(`../public/${f}`, import.meta.url).pathname;
    assert.deepEqual(checkFile(p).filter((x) => x.kind !== 'kana'), [], f);
  }
});
