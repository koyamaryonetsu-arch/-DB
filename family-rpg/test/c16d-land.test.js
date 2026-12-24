// 第158回: 第5部 第2章 第4幕「燃える氷」の 土地の 絵（番号・部品・心ぞうの 3段・とびら・光る 足あと）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { C16D_PAINTERS, C16D_FRAMES, C16D_SPEED } from '../public/js/client/render/tiles-c16d.js';
import { SCENE_PARTS_16D } from '../public/js/client/render/c16d-scene-parts.js';
import { SCENE_OF, C15A_OUTSIDE } from '../public/js/client/render/c15-scenery.js';
import { SCENE_PARTS } from '../public/js/client/render/c15-scene-parts.js';
import { paintDinoPart } from '../public/js/client/render/c15-dino-parts.js';
import { stepC16d, stepList, stepColor, runLight16, LIFE } from '../public/js/client/render/c16d-steps.js';
import { CLOTH_COLORS } from '../public/js/shared/data/looks.js';

const keys = Object.keys(T).filter((k) => /^C16D_/.test(k));
test('番号 1851〜1881 が かさならず、名前と 絵が ぜんぶ ある', () => {
  assert.equal(keys.length, 31); const all = Object.values(T);
  for (const k of keys) { const id = T[k]; assert.ok(id >= 1851 && id <= 1881, k); assert.equal(all.filter((v) => v === id).length, 1, k); assert.ok(TILE_INFO[id], k); assert.equal(typeof C16D_PAINTERS[id], 'function', k); }
  assert.equal(C16D_FRAMES[T.C16D_POOL], 4); assert.ok(C16D_SPEED[T.C16D_POOL] >= 334); for (const k of ['c16forest', 'c16heart']) assert.ok(TILE_INFO[C15A_OUTSIDE[k].tile], k);
  for (const k of ['GROUND', 'MOSS', 'PATH', 'ROOTR', 'ROOTB', 'MEET', 'HALL', 'GEMFLOOR', 'PALE', 'FERN', 'BELL']) assert.ok(!TILE_INFO[T[`C16D_${k}`]].solid, k); for (const k of ['POOL', 'CLIFF', 'WALL', 'HEART1', 'HEART2', 'HEART3', 'DOOR', 'FILL', 'SHROOM']) assert.ok(TILE_INFO[T[`C16D_${k}`]].solid, k);
});
test('立つ 物: 部品が あり、わくの はしで 切れない。心ぞうは 3段で 絵が ちがい、同じ わく', () => {
  for (const k of keys) for (const n of SCENE_OF[T[k]]?.[0] || []) assert.ok(SCENE_PARTS[n], `${k} ${n}`);
  const pic = {}; for (const n of Object.keys(SCENE_PARTS_16D)) { const m = paintDinoPart({ kind: 'scene', part: n }); pic[n] = Buffer.from(m.rgba.buffer).toString('base64'); for (let y = 0; y < m.h; y++) assert.ok(m.rgba[y * m.w * 4 + 3] < 201 && m.rgba[((y + 1) * m.w - 1) * 4 + 3] < 201, `${n} よこ`); for (let x = 0; x < m.w; x++) assert.ok(m.rgba[x * 4 + 3] < 201, `${n} 上`); }
  assert.equal(new Set(['a', 'b', 'c'].flatMap((s) => [0, 1, 2, 3].map((f) => pic[`heart${s}${f}`]))).size, 12);
  for (const s of 'abc') for (let f = 0; f < 4; f++) assert.deepEqual([SCENE_PARTS[`heart${s}${f}`].w, SCENE_PARTS[`heart${s}${f}`].h], [SCENE_PARTS.hearta0.w, SCENE_PARTS.hearta0.h]);
});
test('光る 足あと: 地図の しるしが ある 時だけ・1人ずつ ちがう 形と 服の 色・時間で 消える・数に 上限', () => {
  const f = { map: { steps16: 1 }, time: 1000, me: { x: 5, y: 5 }, game: { sid: 'b', me: { look: { color: 0 } } }, others: new Map([['a', { sid: 'a', x: 8, y: 5, look: { color: 1 } }], ['c', { sid: 'c', x: 9, y: 5, look: { color: 2 } }], ['d', { sid: 'd', x: 10, y: 5, look: { color: 3 } }]]) };
  for (let i = 0; i < 300; i++) { f.time += 50; f.me.y += 0.1; for (const o of f.others.values()) o.y += 0.1; stepC16d(f); }
  const L = f.stepMem16.list; assert.ok(L.length > 150 && L.length <= 320, `${L.length}`); const kinds = new Map(L.map((q) => [q.sid, q.k])); assert.equal(new Set(kinds.values()).size, 4); assert.equal(new Set(L.map((q) => q.c.join())).size, 4); assert.ok(L.every((q) => q.a !== undefined && Math.abs(Math.abs(q.a) - Math.PI) < 0.01)); // 南むき
  for (let i = 0; i < CLOTH_COLORS.length; i++) assert.ok(Math.max(...stepColor(i)) >= 250, `${i}`);
  runLight16(f, [1, 1], [3, 3], 'red'); f.time += 500; stepC16d(f); assert.ok(stepList(f).some((q) => q.k === 4)); f.time += LIFE + 10; stepC16d(f); assert.equal(stepList(f).length, 0);
  f.map = {}; stepC16d(f); assert.equal(f.stepMem16, null); stepC16d(f); assert.equal(stepList(f).length, 0);
});
test('戦いの 背景の 名前・2色の 根の 合わせ目（すきまなく つながる）', async () => {
  const { C16D_BG, C16D_DECOS } = await import('../public/js/client/render/c16d-bg.js'), { rootJoinSheet } = await import('../public/js/client/render/c16d-ground.js'), { rrPx, rbPx, meetPx } = await import('../public/js/client/render/tiles-c16d.js');
  for (const k of ['c16d_forest', 'c16d_heart', 'c16d_root']) assert.ok(C16D_DECOS.has(C16D_BG[k]?.deco), k);
  let im = null; const mk = (w, h) => ({ width: w, height: h, getContext: () => ({ createImageData: () => (im = { data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }) }), c = rootJoinSheet({ x: 17, y: 16, w: 15, h: 11 }, mk), at = (x, y) => [...im.data.slice((y * c.width + x) * 4, (y * c.width + x) * 4 + 4)], hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const W = c.width, H = c.height, X0 = 160, Y0 = 176; // 上の はしの 根・下の はしの MEET は、となりの タイルと おなじ 色
  for (const d of [-20, 0, 20]) { assert.deepEqual(at(W / 2 - 80 + d, 2).slice(0, 3), hex(rrPx(X0 + W / 2 - 80 + d, Y0 + 2))); assert.deepEqual(at(W / 2 + 80 + d, 2).slice(0, 3), hex(rbPx(X0 + W / 2 + 80 + d, Y0 + 2))); assert.deepEqual(at(W / 2 + d, H - 2).slice(0, 3), hex(meetPx(X0 + W / 2 + d, Y0 + H - 2))); }
  for (let y = Math.ceil(H * 0.66); y < H; y++) for (let x = W / 2 - 20; x < W / 2 + 20; x++) assert.equal(at(x, y)[3], 255, `${x},${y}`);
});
