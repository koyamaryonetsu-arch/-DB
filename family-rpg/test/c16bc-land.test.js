// 第157回: 第5部 第2章「火の山」「氷の山」の 土地の 絵（番号・3段の 石の 道・立つ 物・戦いの 背景）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO as TILES } from '../public/js/shared/tiles.js';
import { C16BC_PAINTERS, C16BC_FRAMES, C16BC_SPEED } from '../public/js/client/render/tiles-c16bc.js';
import { SCENE_PARTS_16BC } from '../public/js/client/render/c16bc-scene-parts.js';
import { SCENE_OF, C15A_OUTSIDE } from '../public/js/client/render/c15-scenery.js';
import { SCENE_PARTS } from '../public/js/client/render/c15-scene-parts.js';
import { C16BC_BG, C16BC_DECOS } from '../public/js/client/render/c16bc-bg.js';

const keys = Object.keys(T).filter((k) => /^C16[BC]_/.test(k));
class P { constructor() { this.d = new Map(); } set(x, y, c) { if (c && x >= 0 && y >= 0 && x < 16 && y < 16) this.d.set((y | 0) * 16 + (x | 0), c); } }
const paint = (id, v = 0, f = 0, m = 0) => { const p = new P(); const h = { get: (o, k) => (k in o ? (typeof o[k] === 'function' ? o[k].bind(o) : o[k]) : (...a) => { if (k === 'hline') for (let x = a[0]; x <= a[1]; x++) o.set(x, a[2], a[3]); if (k === 'vline') for (let y = a[1]; y <= a[2]; y++) o.set(a[0], y, a[3]); }) }; C16BC_PAINTERS[id](new Proxy(p, h), v, f, m); return [...p.d].sort((a, b) => a[0] - b[0]).join(); };

test('番号は 1751〜1850 の 中で、かさならず、TILES と 絵が ぜんぶ ある', () => {
  assert.equal(keys.length, 62);
  const all = Object.values(T);
  for (const k of keys) { const id = T[k]; assert.ok(k[3] === 'B' ? id >= 1751 && id <= 1800 : id >= 1801 && id <= 1850, k); assert.equal(all.filter((v) => v === id).length, 1, k); assert.ok(TILES[id], k); assert.equal(typeof C16BC_PAINTERS[id], 'function', k); }
});
test('石の 道の 3段・よう岩は 絵が ちがい、動く 地面は 4コマで ゆっくり', () => {
  const a = ['STONE1', 'STONE2', 'STONE3', 'LAVA'].map((k) => paint(T[`C16B_${k}`]));
  assert.equal(new Set(a).size, 4); assert.ok(a.every((s) => s.length > 500));
  assert.notEqual(paint(T.C16C_SLIDE), paint(T.C16C_ROUGH));
  for (const id of [T.C16B_LAVA, T.C16B_STONE1, T.C16B_STONE2, T.C16B_STONE3]) { assert.equal(C16BC_FRAMES[id], 4); assert.ok((C16BC_SPEED[id] || 460) >= 334, '点めつは 1びょうに 3回まで'); }
});
test('立つ 物は ぜんぶ 部品の 絵が あり、つかわない 部品は ない', () => {
  const used = new Set();
  for (const k of keys) for (const n of SCENE_OF[T[k]]?.[0] || []) { used.add(n); assert.ok(SCENE_PARTS[n], `${k} ${n}`); }
  for (const n of Object.keys(SCENE_PARTS_16BC)) assert.ok(used.has(n) || used.has(n.replace(/1$/, '0')), n);
  for (const [a, b] of [['C16B_LAMP', 'C16B_LAMP_ON'], ['C16C_LAMP', 'C16C_LAMP_ON'], ['C16C_DOOR', 'C16C_DOOR_ON'], ['C16B_ROOT', 'C16B_ROOT_ON']]) assert.notEqual(SCENE_OF[T[a]][0][0], SCENE_OF[T[b]][0][0]);
  for (const k of ['c16rock', 'c16hall', 'c16ice', 'c16cave']) assert.ok(TILES[C15A_OUTSIDE[k].tile], k);
});
test('戦いの 背景: 2つの 山と、6つの 場所の 名前', () => {
  for (const k of ['c16b_volcano', 'c16c_icecave', 'c16b_foot', 'c16b_river', 'c16b_hall', 'c16c_slope', 'c16c_cave', 'c16c_hall']) assert.ok(C16BC_DECOS.has(C16BC_BG[k]?.deco), k);
});
test('すべる 所は SLIDE だけ・手に もつ 物と 石の 絵', async () => {
  const { paintC16bcItem } = await import('../public/js/client/render/c16bc-item-art.js');
  assert.ok(TILES[T.C16C_SLIDE].slide); assert.ok(!TILES[T.C16C_ROUGH].slide);
  for (const k of ['c16x_ice', 'c16x_ember']) for (const f of [0, 1]) assert.ok(paintC16bcItem(k, f).done.w > 0);
  for (const n of [1, 2, 3]) assert.equal(paintC16bcItem(`c16x_stone${n}`).p.w, 16);
  assert.equal(paintC16bcItem('c16x_breath'), null);
});
