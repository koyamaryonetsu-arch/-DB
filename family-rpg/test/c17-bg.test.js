// 第159回: 第5部 第3章の 戦いの 背景 6まい（名前・絵・技の 景色が そろって いる）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { C17A_BG } from '../public/js/shared/maps/c17a-flags.js';
import { C17B_BG } from '../public/js/shared/maps/c17b-flags.js';
import { C17C_BG } from '../public/js/shared/maps/c17c-flags.js';
import { C17D_BG } from '../public/js/shared/maps/c17d-flags.js';
import { C17_BG, C17_DECOS, drawC17Bg, drawC17FloorBg } from '../public/js/client/render/c17-bg.js';
import { C9B_BG } from '../public/js/client/render/c9b-bg.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import '../public/js/client/render/skfx-m15.js';
import '../public/js/client/render/skfx-m15b.js';
import '../public/js/client/render/skfx-m15c.js';
import '../public/js/client/render/skfx-m15d.js';

// 何を かいたかを 数えるだけの、にせの キャンバス。変な 数（NaN）が 来たら すぐ 気づく
const fake = () => { const n = { calls: 0 }, bad = (a) => { for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v)); }; let deep = 0; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => { bad(a); n.calls++; if (k === 'save') deep++; if (k === 'restore') deep--; if (/Gradient/.test(k)) return { addColorStop: (u, c) => { assert.ok(u >= 0 && u <= 1); assert.ok(!/undefined|NaN/.test(c), c); } }; }, set: (o, k, v) => { if (/Style/.test(k) && typeof v === 'string') assert.ok(!/undefined|NaN/.test(v), v); o[k] = v; return true; } }); return { g, n, deep: () => deep }; };
test('章の 旗に 書いた 背景の 名前が、6まいとも ある', () => {
  const ids = [C17A_BG, C17B_BG, C17C_BG, C17D_BG].flatMap((o) => Object.values(o)); assert.equal(new Set(ids).size, 6); for (const k of ids) { assert.ok(C17_DECOS.has(C17_BG[k]?.deco), k); assert.equal(C9B_BG[k], C17_BG[k], k); }
});
test('どの 絵も、さいごまで かける（昼・夜・技の 地面の 高さ）', () => {
  for (const k of C17_DECOS) for (const night of [0, 1]) for (const hor of [78, 84]) { const f = fake(), d = { ...C17_BG[k], night }; drawC17Bg(f.g, d, hor); drawC17FloorBg(f.g, d, hor); assert.ok(f.n.calls > 200, `${k} ${f.n.calls}`); assert.equal(f.deep(), 0, k); }
});
test('技の 景色（m15〜m15d）も、かける', () => { for (const k of ['m15tetsu', 'm15bkago', 'm15bniwa', 'm15cshiro', 'm15csora', 'm15dkanpan', 'm15dshizu']) { const f = fake(); BG[k](f.g); assert.ok(f.n.calls > 200, k); } });
