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
  getContext() { return new Proxy({}, { get: (o, k) => o[k] ?? (() => ({ addColorStop() {} })), set: (o, k, v) => { o[k] = v; return true; } }); }
  getBoundingClientRect() { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; } getClientRects() { return []; } scrollIntoView() {} blur() {} focus() {}
}
const body = new N('body');
let T = 1000; Object.defineProperty(globalThis, 'performance', { value: { now: () => T }, configurable: true, writable: true });
Object.assign(globalThis, { Node: N, innerWidth: 390, innerHeight: 844, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), requestAnimationFrame: () => 0, cancelAnimationFrame() {}, ResizeObserver: class { observe() {} disconnect() {} }, document: { body, head: new N('head'), createElement: (t) => new N(t), createTextNode: (t) => ({ textContent: t, remove() {} }), getElementById: (id) => body.all().find((e) => e.id === id) || null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, activeElement: null } });
for (const id of ['ui', 'touch']) { const e = new N('div'); e.id = id; body.append(e); }
const { MysteryView, noteSpot } = await import('../public/js/client/mystery.js'), { TYPES } = await import('../public/js/shared/mystery-puzzles.js'), { makeRng } = await import('../public/js/shared/rng.js');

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
  t.wait(300); t.key('b'); assert.equal(shut(), 1); assert.equal(t.v.w, null); assert.ok(t.v.hold('b') && !t.v.hold('map')); assert.ok(!t.v.hold('a'), '調べるのは 止めない'); t.wait(690); assert.ok(t.v.hold('b'), '0.7秒は メニューを 開かない'); t.wait(20); assert.ok(!t.v.hold('b'));
  const x = t.card(LOOK); t.wait(400); x.back.click(); assert.equal(shut(), 2, '窓の 外でも 戻れる'); t.wait(400); t.card(LOOK); t.wait(400); t.key('a'); assert.equal(shut(), 3, '見るだけの 窓は A でも 戻れる'); assert.ok(t.v.hold('a'), 'A で 閉じた 続きの A では、また 開かない'); t.wait(360); assert.ok(!t.v.hold('a'));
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
// A の 真下に「決める」が 来る ので、A の 2回押しで 答えを 送らない（指・A・Z・R からの A）
const PATH = { at: [10, 20], w: 4, h: 4 }, make = (k, star, s) => { const rnd = makeRng(s * 31 + star), r = typeof rnd === 'function' ? rnd : () => rnd.next(); return TYPES[k].make(r, star, k === 'path' ? PATH : { n: 6 }); };
test('2回押し: 台 16種は 0.36・0.5・0.8・1.0秒 後に もう 1回 押しても、答えを 送らない。ベルは 0.8秒まで', () => {
  assert.equal(Object.keys(TYPES).length, 16); const acts = (t) => t.sent.filter((m) => m.k === 'act').length;
  for (const k of Object.keys(TYPES)) for (const star of [5]) for (const ms of [360, 500, 800, 1000]) for (const how of ['指', 'A', 'RA']) {
    const t = begin(), p = make(k, star, 1), at = `${k}★${star} ${ms} ${how}`; t.card({ id: `dev:${k}`, title: k, lines: p.say, ui: p.ui }); t.wait(ms);
    const go = t.root().querySelector('.go'); if (how === '指') go?.click(); else { if (how === 'RA') t.key('r'); t.key('a'); }
    assert.equal(acts(t), 0, at); assert.ok(t.v.w, at); assert.equal(JSON.stringify(t.v.mem[`dev:${k}`]?.v ?? null), JSON.stringify((() => { const u = begin(); u.card({ id: 'x', title: k, lines: [], ui: p.ui }); return u.v.mem.x.v ?? null; })()), `${at}: 入れる 物も かわらない`);
  }
  const BELL = { id: 'table', title: '集合のベル', lines: ['…'], acts: [{ a: 'go', label: '推理を始める', main: 1 }] };
  for (const how of ['指', 'A']) for (const ms of [360, 500, 800, 1000]) { const t = begin(); t.card(BELL); t.wait(ms); if (how === '指') t.press('推理を始める'); else t.key('a'); assert.equal(acts(t), ms > 800 ? 1 : 0, `ベル ${ms} ${how}`); assert.ok(t.v.w); }
});
test('決める: さわって いない 間は 押せない（はじめの 形が 答えに ならない 台）。さわれば 押せる。本の台・大時計は 時間で', () => {
  for (const [k, sel] of [['digit', 'Aを上げる'], ['lever', '1番のレバー'], ['mirror', '鏡']]) { const t = begin(); t.card({ id: 'dev:x', title: k, lines: [], ui: make(k, 1, 2).ui }); t.wait(3000); const go = t.root().querySelector('.go'); assert.ok(go.disabled, k); t.root().querySelectorAll('button').find((b) => b.getAttribute('aria-label') === sel).click(); assert.ok(!go.disabled, k); go.click(); assert.equal(t.last().a, 'try', k); }
  for (const k of ['book', 'clock']) { const t = begin(); t.card({ id: 'dev:x', title: k, lines: [], ui: make(k, 1, 2).ui }); t.wait(1300); const go = t.root().querySelector('.go'); assert.ok(!go.disabled); go.click(); assert.equal(t.last().a, 'try', `${k}: はじめの 形が 答えの ことも ある`); }
  // 上の 分け方の 根きょ: くじを たくさん 引いて、はじめの 形が 答えに ならない ことを 見る
  const first = { digit: (u) => Array(u.n).fill(1), lever: (u) => Array(u.n).fill(0), mirror: (u) => u.v0 };
  for (const k of Object.keys(first)) for (let star = 1; star <= 5; star++) for (let s = 0; s < 150; s++) { const p = make(k, star, s); assert.ok(!TYPES[k].check(p, first[k](p.ui)), `${k}★${star} ${s}`); }
  const t = begin(); t.card(DEV); t.wait(); t.root().querySelectorAll('button').find((b) => b.getAttribute('aria-label') === 'Aを上げる').click(); t.key('b'); t.wait(); const n = t.sent.length; t.card(DEV); t.wait(1000); t.root().querySelector('.go').click(); assert.equal(t.sent.length, n, '前に 入れた 答えが 残って いても、2回押しでは 送らない');
});
test('自分で 並べた 人の 手帳: A・B の そばで、何にも 重ならない 所。無ければ 右上に 大きめ', () => {
  const hit = ([x, y], [l, t, r, b]) => Math.hypot(x - Math.max(l, Math.min(r, x)), y - Math.max(t, Math.min(b, y))) < 28;
  for (const [w, h] of [[390, 844], [320, 568], [844, 390], [667, 375]]) for (let i = 0; i < 60; i++) {
    const r = makeRng(i * 7 + w), n = typeof r === 'function' ? r : () => r.next(), ball = (s) => [40 + n() * (w - 80), h * 0.4 + n() * (h * 0.6 - 40), s], a = ball(34), b = ball(34), blocks = [[w - 90, 0, w, 210], [20, h - 150, 150, h - 20]], p = noteSpot({ w, h, a, b, blocks }); if (!p) continue;
    assert.ok(p[0] >= 34 && p[0] <= w - 34 && p[1] >= 34 && p[1] <= h - 34); for (const c of [a, b]) assert.ok(Math.hypot(p[0] - c[0], p[1] - c[1]) >= c[2] + 28 + 7.9); for (const q of blocks) assert.ok(!hit(p, q)); assert.ok(Math.min(...[a, b].map((c) => Math.hypot(p[0] - c[0], p[1] - c[1]))) < 132, 'そばに');
  }
  assert.ok(noteSpot({ w: 390, h: 844, a: [334, 740, 34], b: [256, 784, 34] })); assert.equal(noteSpot({ w: 150, h: 150, a: [50, 75, 34], b: [110, 75, 34] }), null, '空いて いない');
});
test('文字を 打つ 窓の Escape: その 窓だけ 閉じ、打ちかけは 残る。変換中は 何も しない', async () => {
  const t = begin(); t.card(LOOK); t.wait(); t.key('y'); t.wait(); t.press('文字で打つ'); const field = () => document.getElementById('ui').querySelector('.textin'), esc = (o = {}) => { let up = true; for (const [k, f] of field().fs) if (k === 'keydown') f({ key: 'Escape', stopPropagation: () => { up = false; }, ...o }); return up; };
  field().value = 'みぎは'; assert.equal(esc({ isComposing: true }), false); assert.ok(field(), '変換中は 閉じない'); assert.equal(esc({ keyCode: 229 }), false); assert.ok(field());
  assert.equal(esc(), false, '後ろの 窓へ とどかない'); await null; assert.equal(field(), null); assert.ok(t.v.tell && t.v.w); assert.equal(t.root().querySelector('.my-line').textContent, 'みぎは');
  t.key('b'); t.wait(); t.key('y'); assert.equal(t.root().querySelector('.my-line').textContent, 'みぎは'); assert.ok(!t.sent.some((m) => m.t === 'chat'));
});
test('文字を 全部 消して 閉じる（Escape・決定）: 空の まま。前の 文は もどらない・送らない', async () => {
  for (const how of ['Escape', 'Enter']) {
    const t = begin(); t.card(LOOK); t.wait(); t.key('y'); t.wait(); t.press('右'); const line = () => t.root().querySelector('.my-line'), field = () => document.getElementById('ui').querySelector('.textin'); assert.equal(line().textContent, '右');
    line().click(); assert.ok(field()); field().value = ''; for (const [k, f] of field().fs) if (k === 'keydown') f({ key: how, stopPropagation() {} }); await null; await null; assert.equal(field(), null, how); assert.ok(t.v.tell, how);
    assert.match(line().textContent, /文字で打てる/, how); assert.ok(t.root().querySelector('.go').disabled, '空は 送れない'); t.key('b'); t.wait(); t.key('y'); assert.match(line().textContent, /文字で打てる/, `${how}: 開き直しても 空`); assert.ok(!t.sent.some((m) => m.t === 'chat'));
  }
});
test('大時計・本の台: 受けとらない 1.2秒の 間だけ「決める」が 暗い。過ぎたら 明るく、押せる。手帳から 戻った 時は はじめから 明るい', () => {
  const real = globalThis.setTimeout, jobs = []; globalThis.setTimeout = (f, ms) => { jobs.push([T + ms, f]); return 0; }; const pass = (t, ms) => { t.wait(ms); for (const j of jobs.splice(0)) if (j[0] <= T) j[1](); else jobs.push(j); };
  try {
    for (const k of ['book', 'clock']) {
      const t = begin(); t.card({ id: 'dev:x', title: k, lines: [], ui: make(k, 1, 2).ui }); const go = () => t.root().querySelector('.go'), dark = () => go().classList.contains('soon'); assert.ok(dark() && !go().disabled, k); pass(t, 1000); assert.ok(dark()); go().click(); assert.ok(!t.sent.some((m) => m.a === 'try'));
      t.card({ id: 'dev:x', title: k, lines: [], ui: make(k, 1, 2).ui }); assert.ok(dark(), '同じ 窓が 書き直されても'); pass(t, 230); assert.ok(!dark(), k); t.press('手帳'); pass(t, 600); t.key('b'); assert.ok(!dark(), '手帳から'); pass(t, 600); go().click(); assert.equal(t.last().a, 'try', k);
    }
    const t = begin(); t.card(LOOK); assert.ok(!t.root().querySelector('.soon'));
  } finally { globalThis.setTimeout = real; }
});
test('レバー: コントローラーで 動かしても、選んで いる 印が 残る', () => {
  const t = begin(); t.card({ id: 'dev:x', title: '取っ手', lines: [], ui: make('lever', 1, 2).ui }); t.wait(3000); const b = t.root().querySelectorAll('button').find((x) => x.getAttribute('aria-label') === '1番のレバー'); t.v.w.nav.focusEl(b); assert.ok(b.classList.contains('pad-focus'));
  for (const up of [true, false, true]) { b.click(); assert.equal(b.classList.contains('up'), up); assert.ok(b.classList.contains('pad-focus'), '印が 残る'); }
});
test('左手用・片手は 左右の 印が つく。言葉は「戻る」に そろえる', () => {
  globalThis.localStorage = { getItem: (k) => (k === 'kizuna_hand' ? 'oneL' : null), setItem() {} };
  try { const t = begin(), w = t.card(LOOK); assert.ok(w.root.classList.contains('lh') && w.root.classList.contains('one')); globalThis.innerWidth = 900; t.v.hand(); assert.ok(!w.root.classList.contains('lh'), '横持ちは 今までの 並び'); } finally { delete globalThis.localStorage; globalThis.innerWidth = 390; }
  for (const f of ['mystery.js', 'mystery-case-ui.js']) { const s = fs.readFileSync(new URL(`../public/js/client/${f}`, import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, ''); assert.doesNotMatch(s, /'(閉じる|もどる|[^']*にもどる)'/, f); }
});
// ───── 名探偵の ★1（物語の 画面。client/mystery-story-ui.js）─────
const { stateOf } = await import('../public/js/shared/world/mystery-story.js'), { STORY1 } = await import('../public/js/shared/data/mystery-story1.js'), { StoryView } = await import('../public/js/client/mystery-story-ui.js');
const VIC = STORY1.victim, MEN = Object.keys(STORY1.talk), cardOf = (id, o = {}) => ({ id, t: STORY1.cards[id].t, art: id, by: STORY1.cards[id].by || null, q: [].concat(STORY1.cards[id].q || []), pages: STORY1.cards[id].pages, chat: '', new: 0, shown: [], ...o });
const storyState = (o = {}) => ({ star: 1, name: STORY1.name, ch: 1, chn: '何が起きた？', goal: '調べよう', room: 'study', victim: VIC, who: Object.fromEntries(Object.entries(STORY1.people).map(([k, p]) => [k, { name: p.name, job: p.job }])), rooms: [{ id: 'study', name: '書斎', left: 1, must: 1, who: [] }, { id: 'hall', name: '広間', left: 0, who: ['ママ'] }], spots: STORY1.rooms.study.spots.map((s) => ({ id: s.id, name: s.name, seen: 0, ...(s.parts ? { parts: s.parts.map((q) => ({ id: q.id, name: q.name, seen: 0 })) } : {}) })), people: [], scene: null, wait: null, ask: null, quiz: null, hint: null, glow: null, next: { t: '答え合わせへ', lack: 2 }, board: { qs: STORY1.qs.map((q) => ({ id: q.id, label: q.label, a: '', tmp: 0, on: 0 })), ties: MEN.map((who) => ({ who, t: '', tone: 'none', lie: 0 })), cols: STORY1.cols, rows: MEN.map((who) => ({ who, cells: STORY1.cols.map(() => ({ t: '', k: '' })) })) }, papers: {}, cards: [cardOf('bell'), cardOf('dinner')], flash: [], rep: [{ id: 'intro', name: '昨日の夜' }], ...o });
function story(o) {
  const t = begin(); t.v.story = new StoryView(t.v); const y = t.v.story, bar = () => y.w.bar.children.map((b) => b.textContent), press = (x) => { const b = y.w.root.querySelectorAll('button').find((q) => q.textContent.startsWith(x)); assert.ok(b, `${x} が ある`); b.click(); }, ev = (m) => t.v.onMsg({ k: 'ev', ...m }), s = (p = {}) => t.v.onMsg({ k: 'sy', s: storyState({ ...o, ...p }) });
  s(); y.frame(true); t.wait(); return { ...t, y, bar, press, ev, s, sy: () => t.sent.filter((m) => m.k === 'sy') };
}
test('物語の 画面: 読みこむのは 始めた 時だけ・部屋では A で「答え合わせへ」を 押さない・そろうまで 控えめ', () => {
  const js = fs.readFileSync(new URL('../public/js/client/mystery.js', import.meta.url), 'utf8'); assert.ok(!/^import .*mystery-story/m.test(js) && /import\('\.\/mystery-story-ui\.js'\)/.test(js)); assert.equal(typeof stateOf, 'function');
  const t = story(); assert.deepEqual(t.bar(), ['手掛かり　2', '答え合わせへ', 'みんなに話す', '事件ボード']); assert.equal(t.y.w.go, null); const go = () => t.y.w.bar.children[1]; assert.ok(go().classList.contains('dim') && !go().classList.contains('gold')); t.s({ next: { t: '答え合わせへ', lack: 0 } });
  // 残って いる 物が あれば「そろった！」と 言わず、進む 前に ひと言。止めは しない
  assert.ok(!t.y.w.body.textContent.includes('そろった') && t.y.w.body.textContent.includes('まだ見ていない所')); t.wait(); t.press('答え合わせへ'); assert.equal(t.sy().length, 0); assert.ok(t.y.w.root.textContent.includes('このまま')); t.wait(); t.press('もう少し調べたい'); assert.equal(t.sy().length, 0); t.wait(); t.press('答え合わせへ'); t.wait(); t.y.w.root.querySelector('.sy-veil').querySelectorAll('button')[0].click(); assert.equal(t.sy().pop().a, 'next'); t.s({ next: { t: '答え合わせへ', lack: 0, talk: 1 } }); assert.ok(t.y.w.body.textContent.includes('まだ聞いていない話'));
  const rooms = storyState().rooms.map((r) => ({ ...r, left: 0 })); t.s({ rooms, next: { t: '答え合わせへ', lack: 0, talk: 0 } }); assert.ok(t.y.w.body.textContent.includes('そろった')); t.s({ ch: 2, rooms, next: { t: '答え合わせへ', lack: 2, talk: 0 } }); assert.ok(t.y.w.body.textContent.includes('4人に見せて')); t.s({ rooms, next: { t: '答え合わせへ', lack: 0, talk: 0 } });
  assert.ok(go().classList.contains('gold')); assert.equal(t.y.w.go, null);
  t.wait(); t.press('答え合わせへ'); assert.equal(t.sy().at(-1).a, 'next');
});
test('物語の 画面: 手掛かり → 何が言える？ → 分かった。答えた 後に、同じ 問いへ もどらない', () => {
  const t = story(), a = [].concat(STORY1.cards.wound.ask)[0], c = cardOf('wound', { need: { text: a.text, opts: a.opts.map((x) => x.t) } }), n = c.pages.length;
  t.s({ cards: [c] }); t.ev({ e: 'card', card: c }); for (let i = 0; i < n - 1; i++) { t.wait(); t.y.w.go.click(); } t.wait(); t.press('何が言える？'); t.wait(); t.press(a.opts[0].t); t.wait(); t.press('これだ！'); assert.deepEqual([t.sy().at(-1).a, t.sy().at(-1).card, t.sy().at(-1).i], ['say', 'wound', 0]);
  t.ev({ e: 'say', card: 'wound', ok: 0, tx: 'もう一度' }); assert.ok(t.y.w.body.textContent.includes('もう一度')); t.s({ cards: [cardOf('wound')] }); t.ev({ e: 'say', card: 'wound', ok: 1, tx: '分かった事' }); t.wait(); assert.ok(t.y.w.body.textContent.includes('分かった事')); t.press('調べを続ける'); assert.equal(t.y.ev, null);
});
test('物語の 画面: 見せ場は とどいた 順に 1つずつ。読んで いる 間に 答え合わせが 始まっても、何も 失わない', () => {
  const t = story(), w = MEN[0]; t.ev({ e: 'break', who: w, card: cardOf('bell'), word: 'うそ', lines: ['1', '2'] }); t.ev({ e: 'talk', who: w, lines: ['3'] }); t.wait(); assert.ok(t.y.w.body.textContent.includes('うそ')); t.press('話の続きを聞く'); t.wait(); t.press('次へ'); t.wait(); t.press('分かった'); assert.ok(t.y.w.body.textContent.includes('3'));
  t.s({ quiz: { show: 0, i: 0, n: 4, q: 'cause', text: '問い', opts: ['あ', 'い'], pick: null, names: [], tries: 0, back: [] }, next: null }); assert.ok(t.y.w.body.textContent.includes('3')); t.wait(); t.press('分かった'); t.wait(); t.press('い'); t.wait(); t.press('これだ！'); assert.deepEqual([t.sy().at(-1).a, t.sy().at(-1).v], ['ans', 1]);
  t.v.onMsg({ k: 'sy', s: null }); assert.equal(t.y.w, null); assert.ok(!t.y.on);
});
test('物語の 画面: 秒は 画面で 数え、null に もどったら 消す', () => {
  const t = story({ scene: { no: 1, id: 'intro', steps: [], done: 1 }, wait: { n: 1, of: 2, left: 20 }, next: null }), see = () => t.y.w.body.textContent; assert.ok(see().includes('1／2')); const at = t.y.w.body.querySelector('.sy-left'); assert.match(at.textContent, /あと\d+秒/); t.wait(5000); at.tick(); assert.ok(+at.textContent.match(/\d+/)[0] <= 15);
  t.s({ scene: { no: 1, id: 'intro', steps: [], done: 1 }, wait: { n: 1, of: 2, left: null }, next: null }); assert.ok(!/秒/.test(see()));
});
test('物語の 画面: 推理ショーの 証拠は、見つけた 順に よらず 部屋の 順。「新」を 出さない。ほかの 所は 新しい 順', () => {
  const ids = ['bell', 'bag', 'glass', 'pose', 'lock'], no = { pose: 0, lock: 3, glass: 9, bag: 12, bell: 20 }, cards = ids.map((id) => cardOf(id, { no: no[id], new: 1 })), t = story({ cards }), order = () => t.y.w.body.querySelectorAll('.sy-card').map((b) => b.dataset.k.slice(2)), quiz = { show: 1, i: 4, n: 5, text: '問い', pick: 'card', names: [], tries: 0, back: [] };
  t.press('手掛かり'); assert.deepEqual(order(), [...ids].reverse()); assert.ok(t.y.w.body.querySelectorAll('.sy-new').length); t.s({ cards, quiz, next: null, glow: { card: 'bag' } }); assert.deepEqual(order(), ['pose', 'lock', 'glass', 'bag', 'bell']); assert.equal(t.y.w.body.querySelectorAll('.sy-new').length, 0); assert.equal(t.y.w.body.querySelectorAll('.lit').length, 0); t.v.onMsg({ k: 'sy', s: null }); // 風の 音も 止める
});
test('物語の 画面: ひらめきの 返事と ヒントは、送っても 動かない 帯に。ヒントは 外れの 文に かくれず、同じ 文でも 毎回 返す', () => {
  const f = Object.entries(STORY1.flash)[0], cards = ['bell', 'wound', 'lock'].map((id) => cardOf(id)), flash = [{ id: f[0], q: f[1].q, ready: 1, done: 0, force: 1 }], t = story({ cards, flash, next: null }), y = t.y, fix = () => y.w.fix.textContent, hint = (lv) => ({ lv, text: `教える${lv}`, of: `flash:${f[0]}`, ask: 1 });
  assert.equal(y.w.fix.parentNode, y.w.pan); assert.notEqual(y.w.fix.parentNode, y.w.body); const c = () => y.w.body.querySelectorAll('.sy-card'); c()[0].click(); c()[1].click(); t.wait(); t.press('つなぐ'); assert.deepEqual([t.sy().at(-1).a, t.sy().at(-1).id], ['flash', f[0]]);
  t.ev({ e: 'flash', ok: 0, id: f[0], tx: 'ちがうよ', near: 0 }); assert.ok(fix().includes('ちがうよ')); t.press('ヒント'); assert.deepEqual([t.sy().at(-1).a, t.sy().at(-1).flash], ['hint', f[0]]); t.s({ hint: hint(1) }); t.ev({ e: 'hint', lv: 1, tx: '教える1' }); assert.ok(fix().includes('教える1') && !fix().includes('ちがうよ'));
  t.ev({ e: 'flash', ok: 0, id: f[0], tx: '1枚は合う', near: 1 }); assert.ok(fix().includes('教える1') && fix().includes('1枚は合う')); // 後から 外れても、ヒントは 消えない
  t.s({ hint: hint(3) }); for (let i = 0; i < 3; i++) { t.wait(1000); assert.equal(y.hit, ''); t.ev({ e: 'hint', lv: 3, tx: '教える3' }); assert.equal(y.hit, 'sy-jolt'); assert.ok(fix().includes('教える3')); } assert.equal(y.msg, null);
});
test('物語の 画面: 1人の 時は「みんなに話す」を 出さない・解けた 問いは 1まいの まとめ・先に 終わった 人は 手掛かりを 見返せる', () => {
  const t = story({ solo: 1 }); assert.ok(!t.y.w.root.textContent.includes('みんなに話す')); t.ev({ e: 'sum', l: [{ q: '凶器', tx: 'ランプ' }, { q: '死因', tx: 'あざ' }] }); t.wait(); assert.ok(t.y.w.body.textContent.includes('ランプ') && t.y.w.body.textContent.includes('あざ')); t.press('次へ'); assert.equal(t.y.ev, null);
  const u = story({ next: null, quiz: { show: 0, i: 3, n: 4, text: '問い', opts: [], done: 1, pre: 1, pick: null, names: [{ n: 'ママ', ok: 1 }, { n: 'ソラ', ok: 0, at: '凶器' }], tries: 0, back: [] }, wait: { n: 1, of: 2, left: null } }); assert.ok(u.y.w.body.textContent.includes('考え中「凶器」') && u.y.w.body.textContent.includes('みんなに話す')); u.press('手掛かり'); u.wait(); u.press('戻る'); assert.ok(u.y.w.body.textContent.includes('もう解けている'));
});
test('物語の 画面: みんなが 待って いる 時は 読んで いる 人にも 出る・飛んだ 話は その場で 読める・見せた 返事は 動かない 帯・「おわり」は 押すまで 待つ', () => {
  const t = story({ hurry: { left: 50 } }), y = t.y; assert.ok(y.w.newsBox.textContent.includes('みんなが、待っている') && /あと\d+秒/.test(y.w.newsBox.textContent)); t.s({ hurry: null }); assert.ok(!y.w.newsBox.textContent.includes('待っている'));
  t.s({ skip: [{ id: 'none', name: '第2章の終わり' }], scene: { no: 9, id: 'ready', steps: [['say', null, 'つぎの話']], done: 0 }, next: null }); t.wait(); t.press('「第2章の終わり」を読む'); assert.deepEqual([t.sy().at(-1).a, t.sy().at(-1).id], ['again', 'none']); t.wait(); t.press('読まずに進む'); assert.equal(t.sy().at(-1).a, 'skipok');
  const u = story({ cards: [cardOf('bell')], people: [{ id: MEN[0], name: 'あ', topics: [], hello: ['や'], left: 0 }] }); u.y.open({ k: 'pick', who: MEN[0] }); u.ev({ e: 'line', name: '札', tx: '今は、見せない' }); assert.ok(u.y.w.fix.textContent.includes('今は、見せない')); assert.equal(u.y.hit, 'sy-jolt');
  const v = story(); v.ev({ e: 'scene', id: 'end', steps: [['pic', 'fin'], ['hold', '帰る']] }); const c = v.y.scn2; v.y.step(c, () => v.y.shut()); assert.ok(v.bar().includes('帰る') && v.bar().includes('見るのをやめる')); assert.ok(v.y.ev); v.wait(); v.press('帰る'); assert.equal(v.y.ev, null);
});
