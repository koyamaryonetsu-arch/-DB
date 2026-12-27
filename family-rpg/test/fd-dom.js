// 家族ダンジョンの えらぶ 画面を、コントローラーだけで 通す 道具（race-pad・tennis-pad）: 小さな DOM・ボタンを おす 手
import assert from 'node:assert/strict';
import { tick } from './famdun-play.js';
import { withClock, clock } from './race-play.js';

const B = { a: 0, b: 1, x: 2, y: 3, start: 9, up: 12, down: 13, left: 14, right: 15 };
// えらぶ 画面が 使う 分だけの、小さな DOM
export class El {
  constructor(tag) { this.tag = tag; this.kids = []; this.dataset = {}; this.style = { setProperty() {} }; this.on = {}; this.hidden = false; this.disabled = false; this.c = new Set(); this.html = ''; const c = this.c; this.classList = { contains: (k) => c.has(k), add: (k) => c.add(k), remove: (k) => c.delete(k), toggle: (k, v = !c.has(k)) => (v ? c.add(k) : c.delete(k), v) }; }
  set className(v) { this.c.clear(); for (const k of v.split(/\s+/)) if (k) this.c.add(k); }
  set innerHTML(v) { this.html = v; this.kids = [new El('t')]; }
  get innerHTML() { return this.html; }
  set textContent(v) { this.html = v; this.kids = []; }
  get text() { return this.html.replace(/<[^>]*>/g, ' ') + this.kids.map((k) => (typeof k === 'string' ? k : k.text)).join(' '); }
  get firstChild() { return this.kids[0]; } get lastChild() { return this.kids.at(-1); } get offsetWidth() { return 0; } get clientWidth() { return 360; }
  append(...l) { this.kids.push(...l); }
  all() { return this.kids.flatMap((k) => (k instanceof El ? [k, ...k.all()] : [])); }
  querySelector(q) { return this.all().find((k) => k.c.has(q.slice(1)) || k.tag === q) || (q === 'small' ? new El('small') : null); }
  addEventListener(k, f) { this.on[k] = f; }
  click() { if (!this.disabled) { this.onclick?.(); this.on.click?.(); } }
  scrollIntoView() { El.seen = (El.seen || 0) + 1; }
  getBoundingClientRect() { return { top: 0, bottom: 0, left: 0, right: 0 }; }
  getContext() { return new Proxy({}, { get: () => () => {}, set: () => true }); }
}
export function hands(world, bots, ps) {
  const run = async (n = 1) => { for (let k = 0; k < n; k++) { clock.step(1000 / 60); if (k % 3 === 0) await tick(world, bots); for (const p of ps) p.step(1000 / 60); } };
  return { run,
    push: async (p, k, n = 5) => { p.down_.add(B[k]); await run(n); p.down_.delete(B[k]); await run(8); },
    stick: async (p, x, y, n = 5) => { p.gp.axes[0] = x; p.gp.axes[1] = y; await run(n); p.gp.axes[0] = p.gp.axes[1] = 0; await run(8); },
    until: async (fn, max = 40000, t = '') => { let k = 0; for (; k < max && !fn(); k += 10) await run(10); assert.ok(fn(), t); } };
}
globalThis.innerWidth ??= 844; globalThis.innerHeight ??= 390;
export const size = (w, h) => { globalThis.innerWidth = w; globalThis.innerHeight = h; };
export const dom = async (fn) => { const d = globalThis.document; globalThis.document = { createElement: (t) => new El(t), getElementById: () => null, body: new El('body') }; try { return await withClock(fn); } finally { globalThis.document = d; } };

