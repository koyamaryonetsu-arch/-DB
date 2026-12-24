// 第159回 第5部 第3章 第1幕「鉄の森」の 土地の 絵: タイル・立って いる 物・森が 鳴る 14秒・力の 弱い スマホで かく 回数
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { C17A_PAINTERS, C17A_FRAMES } from '../public/js/client/render/tiles-c17a.js';
import { SCENE_OF, C15A_OUTSIDE } from '../public/js/client/render/c15-scenery.js';
import { SCENE_PARTS_17A } from '../public/js/client/render/c17a-scene-parts.js';
import { paintDinoPart } from '../public/js/client/render/c15-dino-parts.js';
import { RING17, ringGlow, ringNow, ringDim, gust, GLINT_VERT } from '../public/js/client/render/c17a-ring.js';
import { C17X_SPECIALS } from '../public/js/client/render/c17x-npc-art.js';

const L = Object.entries(T).filter(([k]) => k.startsWith('C17A_'));
// にせの 画面: かいた 回数を 数える
const ctxOf = (log) => new Proxy({ globalAlpha: 1 }, { get: (o, k) => (k in o ? o[k] : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : (...a) => { if (k === 'drawImage' || k === 'fillRect') log.push([k, o.globalAlpha, ...a]); }), set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document ??= { createElement: () => { const c = { width: 0, height: 0 }; c.getContext = () => ctxOf([]); return c; } };

test('タイル 1911〜1937: 番号が ほかと 重ならない・絵が ある・立つ 物の 絵が ある', () => {
  const count = new Map(); for (const id of Object.values(T)) count.set(id, (count.get(id) || 0) + 1); assert.equal(L.length, 27);
  for (const [k, id] of L) { assert.ok(id >= 1911 && id <= 1937 && TILE_INFO[id], k); assert.equal(count.get(id), 1, k); assert.ok(C17A_PAINTERS[id], k); assert.ok((C17A_FRAMES[id] || 1) <= 4, k); for (const n of SCENE_OF[id]?.[0] || []) assert.ok(n in SCENE_PARTS_17A, n); }
  for (const k of ['TREE', 'TRUNK', 'ROCK', 'WORD', 'PILE', 'GATE', 'GATE_ON']) assert.ok(SCENE_OF[T[`C17A_${k}`]], k); for (const id of ['c17a_iron', 'c17a_room']) assert.ok(C15A_OUTSIDE[MAPS[id].outside], id);
});
test('立って いる 物: わくから はみ出さない・木は 仮の 木（92）より 高く ない', () => {
  for (const k of Object.keys(SCENE_PARTS_17A)) { const m = paintDinoPart({ kind: 'scene', part: k }), at = (x, y) => m.rgba[(y * m.w + x) * 4 + 3] > 200; let e = 0; for (let x = 0; x < m.w; x++) e += at(x, 0); for (let y = 0; y < m.h; y++) e += at(0, y) + at(m.w - 1, y); assert.equal(e, 0, k); assert.ok(SCENE_PARTS_17A[k].h <= 98, k); }
});
test('森が 鳴る 14秒: 1枚 → 広がる → ぜんぶ → さいごの 1枚。なめらかで 点めつしない', () => {
  const far = [6, 15, 30, 55]; assert.ok(ringGlow(0.4, 0.4) > 0.9); for (const d of far) assert.equal(ringGlow(1.5, d), 0); assert.ok(ringGlow(3.6, 4) > 0.2 && ringGlow(3.6, 40) === 0, '近い 木から');
  for (let t = 6; t < 10; t += 0.1) for (const d of far) assert.ok(ringGlow(t, d) > 0.4, `${t} ${d} ぜんぶ 光る`); assert.ok(ringGlow(12.4, 0.4) > 0.9); for (const d of far) assert.equal(ringGlow(12.6, d), 0); assert.equal(ringGlow(RING17.end + 0.1, 0.4), 0); assert.equal(ringGlow(-1, 0), 0);
  for (const d of [0.4, ...far]) { let up = 0, was = 0, dir = 0; for (let t = 0; t <= 15; t += 1 / 60) { const g = ringGlow(t, d); assert.ok(g >= 0 && g <= 1 && Math.abs(g - was) < 0.14, `${d} ${t}`); const n = Math.sign(g - was); if (n > 0 && dir <= 0) up++; if (n) dir = n; was = g; } assert.ok(up <= 14, `${up}回`); } // 1秒に 1回 まで
  for (let t = 0; t < 20; t += 0.1) { assert.ok(gust(20, 20, t) <= 0.43); assert.ok(ringDim(t) <= 0.31); } assert.ok(!/undefined|NaN/.test(GLINT_VERT));
});
test('鳴る 役者 ring17: 置いた 時に 時計が 始まる・消えても 14秒まで つづく・ほかの 地図では 鳴らない', () => {
  assert.ok(C17X_SPECIALS.includes('c17x_wave')); const f = { map: {}, time: 5000, actors: new Map() }; assert.equal(ringNow(f).t, -1); f.actors.set('ring17', { x: 36.5, y: 70.5 }); assert.deepEqual(ringNow(f), { x: 36.5, y: 70.5, t: 0 }); f.time = 9000; assert.equal(ringNow(f).t, 4); f.actors.clear(); f.time = 17000; assert.equal(ringNow(f).t, 12); f.time = 20000; assert.equal(ringNow(f).t, -1);
  f.actors.set('ring17', { x: 1, y: 1 }); assert.equal(ringNow(f).t, 0); f.map = {}; f.actors.clear(); assert.equal(ringNow(f).t, -1);
});
test('かく 回数: 画面の 中の 立つ 物・空気の 重ね（力の 弱い きかいでは もっと 少ない）', async () => {
  const { drawAir17 } = await import('../public/js/client/render/c17a-air.js'), m = MAPS.c17a_iron, stand = new Set(Object.keys(SCENE_OF).map(Number)), leaf = new Set([T.C17A_TREE, T.C17A_TRUNK]); let most = 0, air = 0, weak = 0;
  for (let y = 6; y < m.h; y += 4) for (let x = 5; x < m.w; x += 4) { // スマホ 縦の 2D: 12×26マスの まど
    let n = 0; for (let j = -13; j <= 15; j++) for (let i = -8; i <= 8; i++) { const id = m.tiles[(y + j) * m.w + x + i]; if (x + i >= 0 && x + i < m.w && stand.has(id)) n += leaf.has(id) ? 3 : 1; } most = Math.max(most, n);
    for (const q of [1, 0.5]) { const log = [], f = { map: m, time: 8000, me: { x, y }, vw: 390, vh: 844, skyFx: { quality: q }, actors: new Map([['ring17', { x: 36.5, y: 70.5 }]]) }; ringNow(f); f.time += 8000; drawAir17(f, ctxOf(log), (a, b) => ({ x: 195 + (a - x) * 32, y: 480 + (b - y) * 32, k: 32 }), true); if (q === 1) air = Math.max(air, log.length); else weak = Math.max(weak, log.length); }
  }
  console.log(`# 立つ 物 ${most}・空気 ${air}・弱い きかい ${weak}`); assert.ok(most <= 220, `${most}`); assert.ok(air <= 116, `${air}`); assert.ok(weak <= 95, `${weak}`);
});
