// 第121回 R12: 家族の 声（2026-12-11）「スマホ版のとき、メニュー開いた時に、MPのバーが見えなくなりました。調整して」
//   わけ: メニューを 開くと 上の HUD（HP・MP の バー）を かくす（body.menu-open #hud）。かわりの メニューの 上の まど（.fm-head）には
//         MP の バーが なく、HP の バーも スマホ たての 4人いじょう（.fm-head.many）の 時 だけ だった。
//   直した: .fm-mem に MP の バー（.mpb）を 足して、HP・MP の バーを いつも（スマホ・PC・1〜5人・字の 大きさ 大きい）出す。
//   この テストは CSS が もどらない ように 見張る。docs/plan-r118-trim.md の「R12の 実装メモ」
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

const { FieldMenu, barPct } = await import('../public/js/client/ui/menu.js');
const { newCharacter } = await import('../public/js/shared/stats.js');

function fakeGame(me, supports = []) {
  const g = {
    me, party: supports.length ? { members: [], supports, guests: [] } : null, sid: 's1', waiters: new Set(),
    input: { stack: [], touch: false, pad: { on: false }, push(h) { this.stack.push(h); return h; }, pop(h) { const i = this.stack.lastIndexOf(h); if (i >= 0) this.stack.splice(i, 1); } },
    net: { mode: 'offline', local: null, send: (m) => { if (m.t === 'mission') for (const w of [...g.waiters]) w({ t: 'mission', offline: true }); } },
    audio: { sfx() {} },
    field: new (class Field { static webgl2() { return false; } constructor() { this.map = { kind: 'field' }; this.mapId = 'overworld'; this.me = { x: 1, y: 1 }; } })(),
  };
  return g;
}
const sup = (i, hp, mp) => ({ key: `k${i}`, name: `仲間${i}`, level: 5, hp, maxHp: 40, mp, maxMp: 20, job: 'warrior' });
const kids = (e) => e.children.filter((k) => k instanceof FakeEl);

test('メニューの 上の まど: どの 人にも HP の バーと MP の バー（1〜5人・仲間・HP 0・MP の ない 人）', () => {
  for (const n of [1, 2, 3, 4, 5]) {
    const me = newCharacter({ id: 'h1', name: 'ソラ', job: 'mage', look: { body: 0 } });
    me.mp = 0; // MP 0 でも バーの わくは 出る
    const supports = [sup(1, 20, 10), sup(2, 0, 20), sup(3, 40, 0), { ...sup(4, 4, 0), maxMp: 0, species: 'slime', job: undefined }].slice(0, n - 1);
    const fm = new FieldMenu(fakeGame(me, supports));
    fm.open();
    const mems = kids(fm.headParty);
    assert.equal(mems.length, n, `${n}人`);
    for (const m of mems) {
      const row = kids(m).map((k) => k.className.split(/\s+/)[0]);
      const hp = row.indexOf('hpb');
      const mp = row.indexOf('mpb');
      assert.ok(hp > 0 && mp > hp, `${n}人: H の 下に HP の バー、M の 下に MP の バー（${row.join(',')}）`);
      assert.equal(kids(kids(m)[mp - 1])[0]?.textContent, 'M', 'MP の バーは M の 行の すぐ 下');
      assert.equal(kids(kids(m)[hp - 1])[0]?.textContent, 'H', 'HP の バーは H の 行の すぐ 下');
      for (const b of [kids(m)[hp], kids(m)[mp]]) assert.match(kids(b)[0].style.width, /^\d+%$/);
    }
    // 長さ: ソラは MP 0 → 0%。仲間1 は HP 20/40 → 50%・MP 10/20 → 50%
    assert.equal(kids(kids(mems[0])[row0(mems[0], 'mpb')])[0].style.width, '0%');
    if (n >= 2) {
      assert.equal(kids(kids(mems[1])[row0(mems[1], 'hpb')])[0].style.width, '50%');
      assert.equal(kids(kids(mems[1])[row0(mems[1], 'mpb')])[0].style.width, '50%');
    }
    fm.close();
  }
});
function row0(m, k) { return kids(m).findIndex((x) => x.className.split(/\s+/)[0] === k); }

test('barPct: 0〜100%・MP の ない 人（最大 0）は 0%・はみ出さない', () => {
  assert.equal(barPct(10, 20), '50%');
  assert.equal(barPct(0, 0), '0%');
  assert.equal(barPct(5, 0), '100%'); // 最大 0 は 1 と して 見る（HUD の bar と 同じ）
  assert.equal(barPct(-3, 10), '0%');
  assert.equal(barPct(30, 20), '100%');
  assert.equal(barPct(undefined, 20), '0%');
});

// CSS の 規則を ばらす（@media の 中も。コメントは のぞく）
function rules(css) {
  const out = [];
  const s = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const walk = (txt, media) => {
    let i = 0;
    while (i < txt.length) {
      const open = txt.indexOf('{', i);
      if (open < 0) break;
      const sel = txt.slice(i, open).trim();
      let depth = 1;
      let j = open + 1;
      while (j < txt.length && depth) { if (txt[j] === '{') depth++; else if (txt[j] === '}') depth--; j++; }
      const body = txt.slice(open + 1, j - 1);
      if (sel.startsWith('@')) walk(body, sel);
      else out.push({ sel, body, media });
      i = j;
    }
  };
  walk(s, '');
  return out;
}
// css/style.css と、JS の 中で 入れる CSS（client/*.js・client/ui/*.js）
function allCss() {
  const list = [{ file: 'public/css/style.css', css: src('public/css/style.css') }];
  for (const dir of ['public/js/client', 'public/js/client/ui']) {
    for (const f of fs.readdirSync(new URL(`../${dir}`, import.meta.url))) {
      if (!f.endsWith('.js')) continue;
      const t = src(`${dir}/${f}`);
      for (const m of t.matchAll(/`([^`]*\{[^`]*\}[^`]*)`/g)) if (/[.#][a-z][\w-]*[^{]*\{[^}]*:/.test(m[1])) list.push({ file: `${dir}/${f}`, css: m[1] });
    }
  }
  return list;
}

test('CSS: HP・MP の バーは いつも 出る（display:none に もどって いない。@media・JS の CSS も 見る）', () => {
  const style = rules(src('public/css/style.css'));
  const base = style.find((r) => !r.media && r.sel.split(',').map((x) => x.trim()).includes('.fm-mem .mpb'));
  assert.ok(base, '.fm-mem .mpb の 規則が ある');
  assert.match(base.body, /display:\s*block/);
  assert.ok(base.sel.split(',').map((x) => x.trim()).includes('.fm-mem .hpb'), 'HP の バーも 同じ 規則で いつも 出す');
  const h = base.body.match(/height:\s*([^;]+)/)?.[1] || '';
  assert.ok(h && !/^0/.test(h.trim()), `高さが ある（${h}）`);
  const fill = style.find((r) => r.sel.split(',').map((x) => x.trim()).includes('.fm-mem .mpb > i') && /background:/.test(r.body) && !/,/.test(r.sel));
  assert.ok(fill && /var\(--mp\)/.test(fill.body), 'MP の バーの 中みは MP の 色（HUD と 同じ var(--mp)）');
  // バーを かくす 規則が どこにも ない
  for (const { file, css } of allCss()) {
    for (const r of rules(css)) {
      if (!/\.(mpb|hpb)\b/.test(r.sel) && !/\.fm-(head|mem|party)\b/.test(r.sel)) continue;
      const hides = /display:\s*none|visibility:\s*hidden|height:\s*0(px)?\s*(;|$)|opacity:\s*0(\.0+)?\s*(;|$)/.test(r.body);
      if (!hides) continue;
      for (const sel of r.sel.split(',').map((x) => x.trim())) {
        // 職業の 短い 名前（.jb）・Lv（.lv）を かくすのは よい。バー・人の まど・まど 全体は だめ
        const bad = /\.(mpb|hpb)\b/.test(sel) || /\.fm-(head|mem|party)$/.test(sel);
        assert.ok(!bad, `${file} ${r.media} ${sel} { ${r.body.trim()} } が バーを かくす`);
      }
    }
  }
});

test('CSS: メニューの 上の まどは 中みを 切らない（overflow・max-height が ない）', () => {
  for (const r of rules(src('public/css/style.css'))) {
    if (!r.sel.split(',').some((x) => /\.fm-(head|mem|party)\b/.test(x) && !/\.(n|jb|closebtn|fm-gold)\b/.test(x) && !/> i$/.test(x.trim()) && !/\.(hpb|mpb)$/.test(x.trim()))) continue;
    assert.doesNotMatch(r.body, /max-height|overflow(-y)?:\s*(hidden|auto|scroll)/, `${r.media} ${r.sel} { ${r.body.trim()} }`);
  }
});

test('戦いの 画面の バーは さわって いない（.mpb・.hpb の 規則は メニューの .fm-mem だけ）', () => {
  for (const r of rules(src('public/css/style.css'))) {
    for (const sel of r.sel.split(',').map((x) => x.trim())) {
      if (/\.(mpb|hpb)\b/.test(sel)) assert.match(sel, /\.fm-mem\b/, sel);
    }
  }
  // 戦いの まどの MP の バーの 色は 前の まま
  assert.ok(src('public/css/style.css').includes('.b-mem .gb.mp i { background: linear-gradient(90deg, #3f8fe8, #8fd0ff); }'));
  // メニューの 間は HUD を かくす（だから メニューの まどに バーが いる）
  assert.ok(src('public/css/style.css').includes('body.menu-open #hud { visibility: hidden; }'));
});
