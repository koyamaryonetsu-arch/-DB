// 第6部 第1章 第3幕の 戦いの 背景 4まい（名前・登録・さいごまで かける）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { C18_BG, C18_DECOS, drawC18Bg, drawC18FloorBg } from '../public/js/client/render/c18-bg.js';
import { C9B_BG } from '../public/js/client/render/c9b-bg.js';

// 何を かいたかを 数えるだけの、にせの キャンバス。変な 数（NaN）が 来たら すぐ 気づく
const fake = () => { const n = { calls: 0 }, bad = (a) => { for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v)); }; let deep = 0; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => { bad(a); n.calls++; if (k === 'save') deep++; if (k === 'restore') deep--; if (/Gradient/.test(k)) return { addColorStop: (u, c) => { assert.ok(u >= 0 && u <= 1); assert.ok(!/undefined|NaN/.test(c), c); } }; }, set: (o, k, v) => { if (/Style/.test(k) && typeof v === 'string') assert.ok(!/undefined|NaN/.test(v), v); o[k] = v; return true; } }); return { g, n, deep: () => deep }; };
const IDS = ['c18c_town', 'c18c_hold', 'c18c_sail', 'c18c_top']; // maps/c18c-flags.js の C18C_BG と おなじ 名前
test('4まいとも、戦いの 背景の 表に ある', () => { for (const k of IDS) { const d = C18_BG[k]; assert.ok(C18_DECOS.has(d?.deco), k); assert.equal(C9B_BG[k], d, k); assert.equal(d.hi, 3); assert.equal(d.foot.length, 2); assert.equal(d.sky.length, 4); } });
test('どの 絵も、さいごまで かける（昼・夜・地面の 高さ）', () => { for (const k of IDS) for (const night of [0, 1]) for (const hor of [78, 84]) { const f = fake(), d = { ...C18_BG[k], night }; drawC18Bg(f.g, d, hor); drawC18FloorBg(f.g, d, hor); assert.ok(f.n.calls > 200, `${k} ${f.n.calls}`); assert.equal(f.deep(), 0, k); } });
