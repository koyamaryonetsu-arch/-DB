// 第156回 第5部 第2章 第1幕「湯けむりの谷」の 土地の 絵: 雪の 量・タイル・立って いる 物・湯の 段・星の 穴・背景・体の 雪
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { snowAt, onEdge, inHole } from '../public/js/shared/c16a-half.js';
import { C16A_PAINTERS, C16A_FRAMES } from '../public/js/client/render/tiles-c16a.js';
import { SCENE_OF, landSig } from '../public/js/client/render/c15-scenery.js';
import { DINO_PARTS, paintDinoPart } from '../public/js/client/render/c15-dino-parts.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
import { land16 } from '../public/js/client/render/c16a-ground.js';
import { ironSheet } from '../public/js/client/render/c15d-ground.js';
import { stepSnow16, snowOf } from '../public/js/client/render/c16a-snow.js';

const L = Object.entries(T).filter(([k]) => k.startsWith('C16A_'));
const canvas = (w, h) => { const c = { width: w, height: h }; c.getContext = () => ({ createImageData: (a, b) => ({ data: new Uint8ClampedArray(a * b * 4) }), putImageData: (im) => { c.px = im.data; } }); return c; };

test('雪の 量: 左は 夏・右は 冬・まん中で なめらかに。half の 無い 地図は null', () => {
  const m = { half: { x: 36, w: 8 } }; assert.equal(snowAt({}, 3, 3), null); assert.equal(onEdge({}, 3, 3), 0);
  for (let y = 0; y < 56; y++) { assert.equal(snowAt(m, 20, y), 0); assert.equal(snowAt(m, 52, y), 1); let b = 0; for (let x = 20; x <= 52; x += 0.25) { const s = snowAt(m, x, y); assert.ok(s >= b && s - b < 0.05, `${x},${y}`); b = s; } }
  assert.ok(onEdge(m, 36, 20) > 0.5); assert.equal(onEdge(m, 20, 20), 0);
});
test('タイル 1681〜1716: 名前・絵・コマ。立って いる 物の 絵が ある', () => {
  assert.equal(L.length, 36);
  for (const [k, id] of L) { assert.ok(TILE_INFO[id] && id >= 1681 && id <= 1730, k); assert.ok(C16A_PAINTERS[id], k); assert.ok((C16A_FRAMES[id] || 1) <= 8, k); if (SCENE_OF[id]) for (const n of SCENE_OF[id][0]) assert.ok(DINO_PARTS.scene[n], `${k} ${n}`); }
  for (const k of ['cavemouth', 'bathfront', 'ylamp1']) assert.ok(DINO_PARTS.scene[k], k);
  for (const k of ['vtree0', 'vtree1', 'vtree2', 'vtent', 'bathfront']) { const m = paintDinoPart({ kind: 'scene', part: k }); assert.ok(m.rgba.some((v, i) => i % 4 === 3 && v > 200), k); }
});
test('湯の 3つの 段・星の 穴・向きの かわる 足あと', () => {
  const S = [0, 1, 2].map((step) => land16({ art: 'bath', w: 5, h: 4, step }, canvas)); assert.deepEqual(S.map((c) => c.length), [1, 4, 4]);
  const px = (c) => Buffer.from(c.px).toString('base64'); assert.equal(new Set([...S.map((c) => px(c[0])), px(land16({ art: 'bath', w: 5, h: 4, step: 1, cool: true }, canvas)[0])]).size, 4);
  // 地面の 絵の はしは すける（四角い 切れめが 見えない）
  for (const c of S) for (let x = 0; x < c[0].width; x++) assert.ok(c[0].px[x * 4 + 3] < 90 && c[0].px[((c[0].height - 1) * c[0].width + x) * 4 + 3] < 90, `${x}`);
  const p = { art: 'starhole', x: 14, y: 10.5, w: 15, h: 11 }, h = land16(p, canvas); assert.equal(h.length, 4); assert.ok(inHole(p, 14.5, 11)); assert.ok(!inHole(p, 14.5, 17)); assert.ok(!inHole(p, 5, 11));
  assert.equal(px(ironSheet({ w: 2, h: 3 }, canvas)), px(ironSheet({ w: 2, h: 3, rot: Math.PI }, canvas))); // 第159回: ただの 四角（つめも 指も ない）なので、どちらを 向いても おなじ
});
test('印で かわる 地面の 絵の 合図: 湯けむりの 谷の 地図だけ（ほかの 地図は から）', () => {
  const F = new Set(), f = { map: { prints: [{ flag: 'a' }, { not: 'a' }] }, hasFlag: (k) => F.has(k) }; assert.equal(landSig(f), ''); f.map.land16 = true; assert.equal(landSig(f), '01'); F.add('a'); assert.equal(landSig(f), '10');
});
test('戦いの 背景 2つ（夜も）', () => { for (const id of ['c16a_valley', 'c16a_cave']) assert.ok(battleBgSpec(id).hi === 3 && battleBgSpec(id).deco === id && battleBgSpec(`${id}_night`).deco === id, id); });
test('体の 雪: 境目で つもる・夏で とける・half の 無い 地図と 洞くつでは 出ない・役者 snow16 で 必ず 出る', () => {
  const f = { map: { half: { x: 20, w: 8 } }, me: { x: 20, y: 9, moving: false }, others: new Map(), actors: new Map(), followPos: () => null }, go = (ms) => { for (let i = 0; i < ms / 50; i++) stepSnow16(f, 50); };
  go(5000); const s = snowAt(f.map, 20, 9); assert.ok(s > 0.2 && s < 0.82); assert.equal(snowOf(f, 'me').k, 1); assert.ok(!snowOf(f, 'me').all);
  f.me.x = 5; go(2000); assert.equal(snowOf(f, 'me'), null);
  f.map = { half: { x: 20, air: false } }; f.me.x = 20; go(5000); assert.equal(snowOf(f, 'me'), null);
  f.map = {}; go(500); assert.equal(f.snowMem, null);
  f.actors.set('snow16', { id: 'snow16', x: 0, y: 0 }); f.actors.set('a', { id: 'a', x: 3, y: 3 }); go(1000); assert.equal(snowOf(f, 'me').k, 1); assert.equal(snowOf(f, 'a:a').k, 1); assert.equal(snowOf(f, 'a:snow16'), null);
});
