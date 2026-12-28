// 謎解きの扉の 窓の ボタン（client/mystery.js）: どの 窓でも 右下に 同じ 並び・押しすぎ・戻り方・作りかけの 文。画面の まね（小さい DOM）で 確かめる
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

class N {
  constructor(tag = '') { this.tagName = tag.toUpperCase(); this.children = []; this.parentNode = null; this.style = { setProperty() {} }; this.dataset = {}; this.at = {}; this.fs = []; this.className = ''; this.text = ''; this.scrollTop = 0; this.scrollHeight = this.clientHeight = 0; this.hidden = false; this.disabled = false; const me = this; this.classList = { contains: (c) => me.className.split(/\s+/).includes(c), add: (...l) => { for (const c of l) if (!me.classList.contains(c)) me.className += ` ${c}`; }, remove: (...l) => { me.className = me.className.split(/\s+/).filter((c) => !l.includes(c)).join(' '); }, toggle: (c, on) => { if (on ?? !me.classList.contains(c)) me.classList.add(c); else me.classList.remove(c); } }; }
  get isConnected() { let e = this; while (e.parentNode) e = e.parentNode; return e === body; }
  get offsetParent() { return this.isConnected ? body : null; }
  get textContent() { return this.text + this.children.map((c) => c.textContent).join(''); } set textContent(t) { this.children = []; this.text = String(t); }
  get lastChild() { return this.children.at(-1); } get id() { return this.at.id; } set id(v) { this.at.id = v; }
  setAttribute(k, v) { if (k === 'class') this.className = v; else this.at[k] = String(v); if (k.startsWith('data-')) this.dataset[k.slice(5)] = String(v); } getAttribute(k) { return this.at[k] ?? null; } removeAttribute(k) { delete this.at[k]; }
  addEventListener(k, f, cap) { this.fs.push([k, f, cap === true]); }
  append(...l) { for (const c of l) { c.remove?.(); c.parentNode = this; this.children.push(c); } } prepend(c) { c.remove(); c.parentNode = this; this.children.unshift(c); }
  replaceChildren(...l) { for (const c of this.children) c.parentNode = null; this.children = []; this.append(...l); } remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter((c) => c !== this); this.parentNode = null; }
  contains(e) { for (; e; e = e.parentNode) if (e === this) return true; return false; }
  is(q) { return q.split(',').some((p) => { p = p.trim(); if (/not\(\[disabled\]\)/.test(p) && this.disabled) return false; const [, tag, cls] = p.replace(/:not\(.*?\)/g, '').match(/^([a-z]*)((?:\.[\w-]+)*)/i); return (tag || cls) && (!tag || this.tagName === tag.toUpperCase()) && cls.split('.').filter(Boolean).every((c) => this.classList.contains(c)); }); }
  all() { return this.children.flatMap((c) => [c, ...(c.all?.() || [])]); }
  querySelectorAll(q) { return this.all().filter((e) => q.split(',').some((p) => { const s = p.trim().split(/\s+/); if (!e.is?.(s.at(-1))) return false; let u = e.parentNode; for (const x of s.slice(0, -1).reverse()) { while (u && !u.is(x)) u = u.parentNode; if (!u) return false; u = u.parentNode; } return true; })); }
  querySelector(q) { return this.querySelectorAll(q)[0] || null; } closest(q) { for (let e = this; e; e = e.parentNode) if (e.is(q)) return e; return null; }
  click() { if (this.disabled) return; let stop = false; const e = { target: this, stopPropagation: () => { stop = true; }, preventDefault() {} }, up = []; for (let x = this; x; x = x.parentNode) up.push(x); for (const cap of [true, false]) for (const x of cap ? [...up].reverse() : up) { for (const [k, f, c] of x.fs) if (k === 'click' && c === cap) f(e); if (stop) return; } }
  getBoundingClientRect() { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; } getClientRects() { return []; } scrollIntoView() {} blur() {} focus() {}
}
const body = new N('body');
let T = 1000; Object.defineProperty(globalThis, 'performance', { value: { now: () => T }, configurable: true, writable: true });
Object.assign(globalThis, { Node: N, innerWidth: 390, innerHeight: 844, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), requestAnimationFrame: () => 0, cancelAnimationFrame() {}, ResizeObserver: class { observe() {} disconnect() {} }, document: { body, head: new N('head'), createElement: (t) => new N(t), createTextNode: (t) => ({ textContent: t, remove() {} }), getElementById: (id) => body.all().find((e) => e.id === id) || null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, activeElement: null } });
for (const id of ['ui', 'touch']) { const e = new N('div'); e.id = id; body.append(e); }
const { MysteryView } = await import('../public/js/client/mystery.js');

function begin() {
  document.getElementById('ui').replaceChildren(); const sent = [], stack = [];
  const g = { state: 'field', field: { map: { id: 'my_e1' } }, audio: { sfx() {}, tone() {} }, net: { send: (m) => sent.push(m) }, script: {}, hud: { btns: new N('div') }, input: { touch: true, pad: { on: false }, stack, get busy() { return stack.length > 0; }, push(h) { stack.push(h); return h; }, pop(h) { const i = stack.lastIndexOf(h); if (i >= 0) stack.splice(i, 1); } } };
  const v = new MysteryView(g); Object.defineProperty(v, 'on', { get: () => !!v.st }); g.myst = v;
  v.onMsg({ k: 'st', run: 1, ph: 'play', name: '館', notes: [{ id: 'n1', no: 1, title: '石像', lines: ['右は3'] }], hints: [], card: null, rooms: [] });
  const wait = (ms = 1000) => { T += ms; }, card = (c) => { v.onMsg({ k: 'card', card: { ...c } }); return v.w; }, root = () => (v.tell || v.w)?.root, bar = () => root().querySelector('.my-bar').children.map((b) => b.textContent), press = (t) => { const b = root().querySelectorAll('button').find((x) => x.textContent === t); assert.ok(b, `${t} が ある`); b.click(); }, key = (a) => stack.at(-1)?.onNav(a);
  return { v, g, sent, wait, card, root, bar, press, key, last: () => sent.at(-1) };
}
const LOOK = { id: 's1', title: '石像', lines: ['右は3'], words: ['右', '3'] }, DEV = { id: 'dev:g1', title: '数字錠', lines: ['合わせよう'], ui: { k: 'digit', n: 3 } };
const EVID = { id: 'man:a', title: 'どれを見せる？', lines: ['…'], ui: { k: 'evid', l: [{ id: 'c1', t: '1', s: '1' }] }, acts: [{ a: 'back', label: '話にもどる' }] };
const TALK = { id: 'man:a', title: 'イレーネ', lines: ['「…」'], acts: [{ a: 'claim', label: '昨夜の事' }, { a: 'show', label: '証拠を見せる' }] };

test('ボタン: どの 窓も 同じ 並び（上の 端には 無い）。戻る・伝える ＋ 仕掛けは 手帳・決める', () => {
  const t = begin();
  t.card(LOOK); assert.deepEqual(t.bar(), ['伝える', '戻る']); assert.equal(t.root().querySelectorAll('.my-top button').length, 0);
  t.card(DEV); assert.deepEqual(t.bar(), ['手帳', 'この番号で開ける', '伝える', '戻る']);
  t.card(TALK); assert.deepEqual(t.bar(), ['伝える', '戻る']); assert.deepEqual(t.root().querySelectorAll('.my-foot button').map((b) => b.textContent), ['昨夜の事', '証拠を見せる']);
  t.card(EVID); assert.deepEqual(t.bar(), ['手帳', 'この証拠を見せる', '伝える', '戻る']); assert.equal(t.root().querySelectorAll('.my-foot button').length, 0, '「話にもどる」は 戻るに まとめる');
  t.card({ id: 'table', title: 'ベル', lines: [], acts: [{ a: 'go', label: '推理を始める', main: 1 }] }); assert.deepEqual(t.bar(), ['推理を始める', '伝える', '戻る']);
  t.wait(); t.press('伝える'); assert.deepEqual(t.bar(), ['1つ消す', '送る', '文字で打つ', '戻る']); t.wait(); t.key('b'); t.key('b'); t.wait(); t.key('b'); assert.equal(t.v.w, null);
  t.wait(); t.v.book(); assert.deepEqual(t.bar(), ['伝える', '戻る']); assert.deepEqual(t.root().querySelectorAll('.my-top button').map((b) => b.textContent), ['広間へ帰る'], '取り返しの つかない 物は、戻るから 離れた 上の 端');
});
test('押しすぎ: 出たばかりの 窓は A・B・指・窓の 外で 閉じない。閉じた すぐ後の A・B も 受けとらない', () => {
  const t = begin(), w = t.card(LOOK), shut = () => t.sent.filter((m) => m.k === 'shut').length;
  t.wait(100); t.key('b'); t.key('a'); t.press('戻る'); w.back.click(); assert.equal(shut(), 0); assert.ok(t.v.w);
  t.wait(300); t.key('b'); assert.equal(shut(), 1); assert.equal(t.v.w, null); assert.ok(t.v.hold('a') && t.v.hold('b') && !t.v.hold('map')); t.wait(400); assert.ok(!t.v.hold('b'));
  const x = t.card(LOOK); t.wait(400); x.back.click(); assert.equal(shut(), 2, '窓の 外でも 戻れる'); t.wait(400); t.card(LOOK); t.wait(400); t.key('a'); assert.equal(shut(), 3, '見るだけの 窓は A でも 戻れる');
});
test('戻る: 証拠の 窓は 話へ・自分で 閉じられない 窓は 閉じない', () => {
  const t = begin(); t.card(EVID); t.wait(); t.key('b'); assert.deepEqual([t.last().k, t.last().a], ['act', 'back']); assert.ok(t.v.w);
  t.card(TALK); t.wait(100); t.press('戻る'); assert.ok(t.v.w, '話に もどった すぐ後の 2回目は 受けとらない'); t.wait(); t.press('戻る'); assert.equal(t.last().k, 'shut');
  t.wait(); t.card({ id: 'ready', title: '推理を始める', lines: [], force: 1, acts: [{ a: 'yes', label: '始めよう！', main: 1 }, { a: 'no', label: 'もう少し調べたい' }] });
  assert.deepEqual(t.bar(), ['始めよう！', '伝える', 'もう少し調べたい']); const n = t.sent.length; t.wait(600); t.key('a'); t.key('b'); assert.equal(t.sent.length, n, '急に 出た 窓は、少し 長く 受けとらない');
  t.wait(300); t.key('b'); assert.equal(t.last().a, 'no'); t.card({ id: 'ready', title: '推理を始める', lines: ['待っている'], force: 1 }); assert.deepEqual(t.bar(), ['伝える']); t.wait(); const m = t.sent.length; t.key('b'); assert.equal(t.sent.length, m); assert.ok(t.v.w);
});
test('仕掛けから 手帳へ 行って 戻る: 入れた 物・見て いた 所が 残り、サーバーへ「閉じた」と 言わない', () => {
  const t = begin(); t.card(DEV); t.wait(); t.root().querySelectorAll('button').find((b) => b.getAttribute('aria-label') === 'Aを上げる').click(); t.root().querySelector('.my-body').scrollTop = 40;
  t.key('map'); assert.equal(t.v.w.kind, 'book'); assert.ok(!t.sent.some((m) => m.k === 'shut')); t.wait(); t.key('b'); assert.equal(t.v.w.kind, 'card'); assert.equal(t.root().querySelector('.my-body').scrollTop, 40);
  t.wait(); t.press('この番号で開ける'); assert.deepEqual(t.last(), { t: 'my', k: 'act', id: 'dev:g1', a: 'try', v: [2, 1, 1] }); assert.ok(!t.sent.some((m) => m.k === 'shut'));
  t.key('map'); t.v.onMsg({ k: 'card', card: null }); t.wait(); t.key('b'); assert.equal(t.v.w, null, 'もう ない 窓には 戻らない');
});
test('待ち時間は 手帳を 見ても のびない・手帳は 前に 見て いた 所の まま・作りかけの 文は 残る', () => {
  const t = begin(); t.card({ ...DEV, ui: { ...DEV.ui, wait: 5000 } }); const go = () => t.root().querySelector('.go').textContent; assert.equal(go(), 'あと5秒待つ'); t.wait(2000); t.key('map'); t.root().querySelector('.my-one').scrollTop = 30; t.wait(1000); t.key('b'); assert.equal(go(), 'あと2秒待つ');
  t.wait(); t.key('b'); t.wait(); t.v.book(); assert.equal(t.root().querySelector('.my-one').scrollTop, 30); t.wait(); t.key('b');
  t.wait(); t.card(LOOK); t.wait(); t.key('y'); assert.ok(t.root().querySelector('.my-see').textContent.includes('右は3'), '見て いた 物の 文も 出す'); t.wait(); t.press('右'); t.press('3'); t.key('b'); assert.equal(t.v.tell, null); t.key('b'); assert.ok(t.v.w, '後ろの 窓は 続けて 閉じない');
  t.wait(); t.key('y'); assert.equal(t.root().querySelector('.my-line').textContent, '右3'); t.wait(); t.press('送る'); assert.deepEqual(t.last(), { t: 'chat', text: '右3' }); t.wait(); t.key('y'); assert.notEqual(t.root().querySelector('.my-line').textContent, '右3', '送ったら 消える');
});
test('印: 画面は A・B、コントローラーは B・R／A・Y・SELECT、キーボードは X・E／Z・Y・M', () => {
  const marks = (touch, on) => { const t = begin(); t.g.input.touch = touch; t.g.input.pad.on = on; t.card(DEV); return Object.fromEntries(t.root().querySelector('.my-bar').children.map((b) => [b.textContent, [b.dataset.p, b.dataset.a].filter(Boolean).join('')])); };
  assert.deepEqual(marks(true, false), { 手帳: '', この番号で開ける: 'A', 伝える: '', 戻る: 'B' }); assert.deepEqual(marks(true, true), { 手帳: 'SELECT', この番号で開ける: 'RA', 伝える: 'Y', 戻る: 'B' }); assert.deepEqual(marks(false, false), { 手帳: 'M', この番号で開ける: 'EZ', 伝える: 'Y', 戻る: 'X' });
});
test('左手用・片手は 左右の 印が つく。言葉は「戻る」に そろえる', () => {
  globalThis.localStorage = { getItem: (k) => (k === 'kizuna_hand' ? 'oneL' : null), setItem() {} };
  try { const t = begin(), w = t.card(LOOK); assert.ok(w.root.classList.contains('lh') && w.root.classList.contains('one')); globalThis.innerWidth = 900; t.v.hand(); assert.ok(!w.root.classList.contains('lh'), '横持ちは 今までの 並び'); } finally { delete globalThis.localStorage; globalThis.innerWidth = 390; }
  for (const f of ['mystery.js', 'mystery-case-ui.js']) { const s = fs.readFileSync(new URL(`../public/js/client/${f}`, import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, ''); assert.doesNotMatch(s, /'(閉じる|もどる|[^']*にもどる)'/, f); }
});
