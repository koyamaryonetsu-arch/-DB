// 第119回 R6: 家族の 声（2026-12-08）
//   「メニュー表記が、さっぱりしすぎ」→ メインメニューを 第118回 M1 の 9こ から 前の 19こに もどした
//   「職業と種類の切り分けが非常にやりづらい。職業はいらない」→ 呪文・技の 画面の「職業で見る」を なくした（種類ごとの 一覧 だけ）
// 第119回 R9（家族の 答え 2026-12-08）: 作戦の「使う技を選ぶ」の 画面の「職業で見る」も なくした（種類ごとの 一覧 だけ）
// docs/plan-r118-trim.md の「R6の 実装メモ」。メニューは にせの DOM で うごかす
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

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
    this.clientHeight = 100;
    this.scrollHeight = 100;
    this.offsetHeight = 0;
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
  insertAdjacentHTML(_, h) { this.html = (this.html || '') + h; }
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

const texts = (e) => [e.textContent, e.html, ...(e.children || []).flatMap((k) => (k instanceof FakeEl ? texts(k) : []))].filter(Boolean);
const all = (e) => [e, ...(e.children || []).flatMap((k) => (k instanceof FakeEl ? all(k) : []))];
// クラスは el() の className か classList（cls）
const hasCls = (e, k) => e.cls.has(k) || String(e.className || '').split(/\s+/).includes(k);
const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const { FieldMenu, MAIN, skillTopKeys } = await import('../public/js/client/ui/menu.js');
const { newCharacter, gainExp, expForLevel } = await import('../public/js/shared/stats.js');
const { JOB_MAX_LEVEL } = await import('../public/js/shared/data/jobs.js');
const { NEWS } = await import('../public/js/shared/data/news.js');
const { checkFile } = await import('../tools/kanji-check.mjs');

// 第117回までの メインメニュー（19こ）
const OLD_MAIN = [
  ['話す', 'talk'], ['道具', 'items'], ['呪文・技', 'skills'], ['まんたん', 'fullheal'], ['装備', 'equip'], ['強さ', 'status'], ['仲間', 'party'], ['作戦', 'tactics'],
  ['乗り物', 'vehicle'], ['図鑑', 'zukan'], ['幻の書', 'phantom'], ['マップ', 'map'], ['クエスト', 'quest'], ['冒険のしおり', 'shiori'], ['家族ミッション', 'mission'],
  ['お知らせ', 'news'], ['掲示板', 'fboard'], ['設定', 'settings'], ['終わる', 'quit'],
];

const fakeInput = () => {
  const stack = [];
  return {
    stack, touch: false, pad: { on: false },
    push(h) { stack.push(h); return h; },
    pop(h) { const i = stack.lastIndexOf(h); if (i >= 0) stack.splice(i, 1); },
    emit(a, rep) { stack[stack.length - 1]?.onNav?.(a, rep); },
  };
};
function fakeGame(me) {
  const input = fakeInput();
  const sent = [];
  const g = {
    me, input, party: null, sid: 's1', sent, waiters: new Set(),
    net: { mode: 'offline', local: null, send: (m) => { sent.push(m); if (m.t === 'mission') for (const w of [...g.waiters]) w({ t: 'mission', offline: true }); } },
    audio: { sfx() {} },
    field: new (class Field { static webgl2() { return false; } constructor() { this.map = { kind: 'field' }; this.mapId = 'overworld'; this.me = { x: 1, y: 1 }; } })(),
    quitToTitle() { g.quit = true; },
  };
  return g;
}
// いくつもの 職業で 技を 覚えた 人（前は「職業で見る」に 職業の タブが ならんだ）
function hero() {
  const c = newCharacter({ id: 'h1', name: 'ソラ', job: 'mage', look: { body: 0 } });
  gainExp(c, expForLevel(40) - c.exp);
  c.jobs.mage = { lv: JOB_MAX_LEVEL, b: 999 };
  c.jobs.priest = { lv: JOB_MAX_LEVEL, b: 999 };
  c.jobs.warrior = { lv: JOB_MAX_LEVEL, b: 999 };
  c.newsRead = [];
  return c;
}
const labels = (lm) => lm.items.filter((x) => !x.header).map((x) => x.label);
const tick = () => new Promise((r) => setTimeout(r, 0));

test('メインメニューは 前の 19こ（同じ 名前・同じ ならび）。冒険・設定の 入口は ない', () => {
  assert.equal(MAIN.length, 19);
  assert.deepEqual(MAIN.map((x) => [x.label, x.value]), OLD_MAIN);
  const me = hero();
  const g = fakeGame(me);
  const fm = new FieldMenu(g);
  g.menu = fm;
  fm.open();
  assert.deepEqual(labels(fm.menu), OLD_MAIN.map(([l]) => l));
  assert.ok(!fm.menu.items.some((x) => ['adventure', 'system'].includes(x.value)));
  fm.close();
});

test('行き先: どの 項目も 右に 見本が 出て、選ぶと 前と 同じ 画面（もどると メインメニュー・カーソルは その 項目）', async () => {
  const me = hero();
  me.items = [{ id: 'herb', n: 3 }];
  me.vehicles = ['kickboard'];
  const g = fakeGame(me);
  const fm = new FieldMenu(g);
  g.menu = fm;
  fm.open();
  for (const [label, v] of OLD_MAIN) {
    fm.preview(v);
    assert.ok(fm.main.children.length > 0, `${label}: 右の 見本`);
  }
  // 第135回 F4班: 強さと クエストは、仲間が いない 時も 大きい まどに 入る（前は 右の 見本だけで、スマホでは 3行半しか 見えなかった）
  // 画面に 入って、B で もどる 項目（仲間が いないので 呪文・技・装備は すぐ その 人の 画面）
  //   第144回: 装備は 絵の 札の 大きい 画面（ui/gear-screen.js。もどると メインメニュー）
  assert.match(src('public/js/client/ui/menu.js'), /return openGear\(this\)\.then\(\(\) => \{\n\s+if \(!this\.root\) return;\n\s+this\.menu\.focus\(\);\n\s+this\.preview\('equip'\);/);
  for (const v of ['items', 'skills', 'status', 'quest', 'party', 'tactics', 'vehicle', 'zukan', 'phantom', 'news', 'fboard', 'settings']) {
    const i = fm.menu.items.findIndex((x) => x.value === v);
    fm.menu.idx = i;
    fm.preview(v);
    fm.select(v);
    assert.ok(!fm.menu.active, `${v}: 画面に 入る`);
    assert.equal(fm.titleText.textContent, OLD_MAIN.find(([, x]) => x === v)[0], `${v}: 見出し`);
    fm.back();
    assert.ok(fm.menu.active, `${v}: B で メインメニュー`);
    assert.equal(fm.menu.current.value, v);
  }
  // まんたん: 呪文で・道具で・やめる（やめる → メインメニュー）
  fm.select('fullheal');
  await tick();
  g.input.emit('down');
  g.input.emit('down');
  g.input.emit('a');
  await tick();
  assert.ok(!g.sent.some((x) => x.action === 'fullHeal'), 'やめる');
  assert.ok(fm.menu.active);
  // 乗り物は 道具の タブには ない
  fm.select('items');
  assert.equal(fm.itemTab, 'use');
  g.input.emit('left');
  assert.equal(fm.itemTab, 'use');
  fm.back();
  // 終わる → いいえ
  fm.select('quit');
  await tick();
  g.input.emit('down');
  g.input.emit('a');
  await tick();
  assert.ok(!g.quit && fm.menu.active, 'いいえ で メインメニュー');
  fm.close();
});

test('●: お知らせ・クエスト（困っている人）・掲示板 の 行に（前と 同じ）。お知らせを 読むと 消える', () => {
  const m = src('public/js/client/ui/menu.js');
  assert.match(m, /items: MAIN\.map\(\(it\) => \(\(it\.value === 'news' && hasUnreadNews\(g\.me\)\) \|\| \(it\.value === 'quest' && hasNewAsk\(g\.me\)\) \|\| \(it\.value === 'fboard' && hasBoardUnread\(g\)\) \? \{ \.\.\.it, cls: 'has-new' \} : it\)\),/);
  assert.match(src('public/js/client/ui/family-board.js'), /if \(it\.value !== 'fboard'\) return;/);
  const me = hero();
  const g = fakeGame(me);
  const fm = new FieldMenu(g);
  g.menu = fm;
  fm.open();
  const row = (v) => fm.menu.items.find((x) => x.value === v);
  assert.ok(NEWS.length && /has-new/.test(row('news').cls || ''));
  fm.select('news');
  assert.ok(!/has-new/.test(row('news').cls || ''));
  fm.close();
});

test('呪文・技の 画面: 「職業で見る」は ない。上の タブは 6つ・覚えた技は 種類ごとの 一覧 だけ（Y でも 職業に ならない）', () => {
  assert.deepEqual(skillTopKeys(), ['list', 'heal', 'other', 'fav', 'combo', 'dual']);
  assert.deepEqual(skillTopKeys(true), skillTopKeys(false));
  const me = hero();
  const g = fakeGame(me);
  const fm = new FieldMenu(g);
  g.menu = fm;
  fm.open();
  for (const mode of ['list', 'heal', 'other', 'fav', 'combo', 'dual']) {
    fm.skillMode = mode;
    fm.select('skills');
    const ts = texts(fm.main).join('\n');
    assert.ok(!/職業で見る|種類で見る/.test(ts), `${mode}: 見方の 字は 出さない`);
    assert.ok(!all(fm.main).some((e) => hasCls(e, 'sk-learn-tab') || hasCls(e, 'slt-v') || hasCls(e, 'lv-now')), `${mode}: 見方の ボタンは ない`);
    fm.back();
  }
  // 覚えた技: 呪文／特技 と 種類の タブ。Y を おしても 見方は かわらない
  fm.skillMode = 'list';
  fm.select('skills');
  const secs = all(fm.main).filter((e) => hasCls(e, 'lv-s')).map((e) => e.textContent);
  assert.deepEqual(secs, ['呪文', '特技']);
  g.input.emit('y');
  assert.equal(fm.skillMode, 'list');
  assert.ok(!/職業で見る/.test(texts(fm.main).join('\n')));
  assert.equal(JSON.parse(localStorage.getItem('kizuna_learnview') || '{}').view, undefined, '見方を おぼえない');
  fm.close();
  // 画面の 文（ヒント）にも 見方は 出さない
  const m = src('public/js/client/ui/menu.js');
  const sk = m.slice(m.indexOf('  skillsView('), m.indexOf('  stickInfo(box, info) {'));
  assert.ok(sk.length > 1000);
  const code = sk.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n'); // コメントは のぞく
  assert.ok(!/職業で見る|Yで見方|と見方|learnedJobTabs|onY: \(\) => setView/.test(code));
});

test('前に「職業で見る」を えらんで いた 機械は 種類で見る に（記録の view・職業の タブは すてる。種類の タブは のこる）', () => {
  localStorage.setItem('kizuna_learnview', JSON.stringify({ view: 'job', tab: { kind: 'skill:job', job: 'job:mage' } }));
  const me = hero();
  const g = fakeGame(me);
  const fm = new FieldMenu(g);
  assert.deepEqual(fm.learnPref(), { tab: { kind: 'skill:job' } });
  assert.deepEqual(JSON.parse(localStorage.getItem('kizuna_learnview')), { tab: { kind: 'skill:job' } }, '記録も 書きなおす');
  g.menu = fm;
  fm.open();
  fm.skillMode = 'list';
  fm.select('skills');
  assert.ok(!/職業で見る/.test(texts(fm.main).join('\n')));
  assert.deepEqual(all(fm.main).filter((e) => hasCls(e, 'lv-s') && hasCls(e, 'sel')).map((e) => e.textContent), ['特技'], '前の 種類の タブ（特技）');
  fm.close();
  // こわれた 記録・ない 時
  localStorage.setItem('kizuna_learnview', 'null');
  assert.deepEqual(fm.learnPref(), {});
  store.delete('kizuna_learnview');
  assert.deepEqual(fm.learnPref(), {});
});

// ───── 第119回 R9: 作戦の「使う技を選ぶ」 ─────
// 作戦 → 自分 → 使う技を選ぶ の 画面を 開く
async function openOffView(fm, g) {
  fm.select('tactics');
  assert.ok(!fm.menu.active, '作戦の 画面');
  g.input.emit('a'); // 自分（オートのとき）
  await tick();
  g.input.emit('down'); // 使う技を選ぶ
  g.input.emit('a');
  await tick();
  const box = fm.main.children.find((e) => hasCls(e, 'off-view'));
  assert.ok(box, '使う技を選ぶ の 画面');
  return box;
}
const tabTexts = (box) => all(box).filter((e) => e.attrs.role === 'tab').map((e) => e.textContent);

test('作戦の 使う技を選ぶ: 「職業で見る」は ない。上の タブは 全て と 種類ごと（呪文・回復 など）だけ・Y でも かわらない', async () => {
  const me = hero();
  const g = fakeGame(me);
  const fm = new FieldMenu(g);
  g.menu = fm;
  fm.open();
  const box = await openOffView(fm, g);
  const ts = texts(box).join('\n');
  assert.ok(!/職業で見る|種類で見る|見方/.test(ts), '見方の 字（ボタン・ヒント）は 出さない');
  assert.ok(!all(box).some((e) => hasCls(e, 'off-viewbtn')), '見方の ボタンは ない');
  const tabs = tabTexts(box);
  assert.equal(tabs[0], '全て');
  assert.ok(tabs.length > 3, tabs.join(','));
  assert.ok(tabs.slice(1).every((t) => /^(呪文|特技)・/.test(t)), `種類ごとの タブ だけ: ${tabs.join(',')}`);
  // 全部使う／全部使わない・種類ごと は そのまま
  const vals = fm.sub.items.map((x) => x.value);
  for (const v of ['__allOn', '__allOff', '__kind']) assert.ok(vals.includes(v), v);
  // Y を おしても 見方は かわらない（つくりなおさない）
  g.input.emit('y');
  const box2 = fm.main.children.find((e) => hasCls(e, 'off-view'));
  assert.deepEqual(tabTexts(box2), tabs);
  assert.deepEqual(fm.offState.auto, { tab: 'every' }, '見方は おぼえない');
  // L・R（タブ）で となりの 種類へ。このタブ も 出る
  fm.sub.onTab(1);
  const box3 = fm.main.children.find((e) => hasCls(e, 'off-view'));
  assert.equal(fm.offState.auto.tab.split(':').length, 2);
  assert.ok(fm.sub.items.some((x) => x.value === '__tabOn') && fm.sub.items.some((x) => x.value === '__tabOff'), 'このタブを…');
  assert.equal(all(box3).find((e) => e.attrs.role === 'tab' && hasCls(e, 'sel'))?.textContent, tabs[1]);
  fm.close();
  // ヒントの 文（コントローラー・タッチ・キーボード）にも 見方は ない
  const m = src('public/js/client/ui/menu.js');
  const view = m.slice(m.indexOf('  skillOffView(key'), m.indexOf('  // ───── クエスト ─────'));
  const code = view.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  assert.ok(!/職業で見る|種類で見る|見方|learnedJobTabs|LEARN_VIEWS|onY:|setView/.test(code));
  assert.match(code, /'コントローラー：L・Rでタブ・左右で1画面' : g\.input\.touch \? 'タブのボタンをタップ' : '◀ ▶（左右）でタブを切り替え'/);
});

test('作戦の 使う技を選ぶ: 前に「職業で見る」を えらんで いた 人は 種類で見る に（見方と 職業の タブは すてる。種類の タブは のこる）', async () => {
  const me = hero();
  const g = fakeGame(me);
  const fm = new FieldMenu(g);
  g.menu = fm;
  fm.offState = { auto: { view: 'job', tab: 'job:mage' } };
  fm.open();
  let box = await openOffView(fm, g);
  assert.deepEqual(fm.offState.auto, { tab: 'every' });
  assert.ok(!/職業で見る/.test(texts(box).join('\n')));
  assert.ok(tabTexts(box).slice(1).every((t) => /^(呪文|特技)・/.test(t)));
  fm.close();
  // 種類で見る の 時の タブは そのまま
  fm.offState = { auto: { view: 'kind', tab: 'spell:heal' } };
  fm.open();
  box = await openOffView(fm, g);
  assert.deepEqual(fm.offState.auto, { tab: 'spell:heal' });
  assert.equal(all(box).find((e) => e.attrs.role === 'tab' && hasCls(e, 'sel'))?.textContent, '呪文・回復');
  fm.close();
});

test('画面の 文字（使えない 漢字・文の 中の 空白）', () => {
  for (const f of ['public/js/client/ui/menu.js', 'public/js/client/ui/r107-css.js', 'public/js/client/ui/family-board.js', 'public/js/client/ui/vehicles.js', 'public/js/shared/skill-view.js']) {
    const p = new URL(`../${f}`, import.meta.url).pathname;
    assert.deepEqual(checkFile(p).filter((x) => x.kind !== 'kana'), [], f);
  }
});
