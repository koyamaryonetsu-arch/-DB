// 2.5D で 手前の かべに かくれる 宝箱（全部の 地図）: かくれた 所を すかして 見せる（render/see-through.js・field3d.js の see）
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Field3D } from '../public/js/client/render/field3d.js';
import * as THREE from '../public/vendor/three.min.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { TILE_INFO } from '../public/js/shared/tiles.js';
import { shownPart, SEE_UNDER, SEE_NPC } from '../public/js/client/render/see-through.js';
import { c9cBlockSpec } from '../public/js/client/render/tiles-c9c.js';

const src = (f) => fs.readFileSync(new URL(`../public/js/client/${f}`, import.meta.url), 'utf8');
test('見えて いる わりあい: 手前が ゆかなら ぜんぶ・かべが 高いほど 少ない', () => {
  const at = (h) => shownPart((x, y) => (y === 6 ? h : 0), 3, 5);
  assert.equal(at(0), 1); assert.ok(at(0.5) > at(1.0) && at(1.25) < SEE_UNDER && at(1.6) < 0.2);
});
test('さかさのピラミッドの 宝箱は、置き場所も 番号も そのまま。かべに かくれる 物は 見える ように なる', () => {
  const ids = [];
  for (const id of ['c9c_p2', 'c9c_p3']) {
    const m = MAPS[id], top = (x, y) => { const t = m.tiles[y * m.w + x]; return TILE_INFO[t]?.solid ? c9cBlockSpec(t, 0)?.h ?? 0 : 0; };
    for (const c of m.chests) { ids.push([c.id, c.x, c.y, c.c9cSide].join()); if (c.c9cSide === 'ceil') assert.ok(shownPart(top, c.x, c.y) < SEE_UNDER, `${c.id} は 手前の かべに かくれて いる`); }
  }
  assert.deepEqual(ids, ['c9c_q2,16,7,floor', 'c9c_q3,1,21,floor', 'c9c_q4,17,21,ceil', 'c9c_q5,17,1,floor', 'c9c_q6,1,17,ceil', 'c9c_q7,25,17,floor']);
});
test('全部の 地図の 宝箱が すけて 見える。宝箱だけ（人・かんばんは そのまま）・出て いない 宝箱は 出さない', () => {
  const f = src('field.js'), body = f.slice(f.indexOf('entities3d() {')), at = body.slice(0, body.indexOf('hideMe'));
  assert.equal((at.match(/see: true/g) || []).length, 2, '置いて ある 宝箱と、フィールドの 宝箱'); assert.doesNotMatch(f, /see: !!m/);
  assert.match(at, /if \(!condOk\(ch\.show, hasF\) \|\| this\.chestGone\(ch\)\) continue;\n\s*out\.push\(\{ key: 'c:'/);
  assert.match(at, /chestCanvas3d\(!!this\.game\.me\?\.chests\?\.\[ch\.id\]\)/); // 開けた 宝箱は 開いた 絵
});
test('すけた 宝箱: かくれた 時だけ 足す・やねの 下は 出さない・手前の 人より 先に かく・かすみの 遠くでは うすれる', () => {
  let list = [], roof = false;
  const r = {
    field: { map: {}, entities3d: () => list }, sprites: new Map(), scene: new THREE.Scene(), tmp: new THREE.Vector3(), camera: new THREE.PerspectiveCamera(), topH: (x, y) => (x === 3 && y === 6 ? 1.6 : 0),
    shadows: { count: 0, setMatrixAt() {}, instanceMatrix: {} }, floorAt: () => 0, hiddenByRoof: () => roof, behindWall: Field3D.prototype.behindWall, tex: (c) => (c.t ||= {}),
  };
  r.camera.position.set(0, 10, 10);
  const canvas = { width: 16, height: 16 }, open = { width: 16, height: 18 }, chest = (key, x, c = canvas) => ({ key, canvas: c, x: x + 0.5, y: 5.8, anchor: 1, see: true });
  const draw = (...l) => { list = l; Field3D.prototype.updateSprites.call(r); return (k) => r.sprites.get(k); };
  let at = draw(chest('c:a', 3), chest('c:b', 8), { key: 'n:x', canvas, x: 3.5, y: 5.8 }, { key: 'me', canvas, x: 3.5, y: 7.2 });
  const v = at('v:c:a'), m = v.material;
  assert.ok(v.visible && m.opacity === 0.9 && m.fog && !m.transparent && !m.depthWrite && m.depthFunc === 6, 'かくれた 所だけ・人と 同じ 組で かく');
  assert.ok(v.renderOrder > 0 && at('me').renderOrder > v.renderOrder, '地形の 後・人の 前'); assert.ok(!at('v:c:b') && !at('v:n:x') && !at('v:me'), 'かくれて いない 宝箱と、人には 足さない');
  at = draw(chest('c:a', 3, open)); assert.equal(at('v:c:a').material.map, open.t, '開けたら 開いた 絵');
  roof = true; at = draw(chest('c:a', 3)); assert.ok(!at('v:c:a').visible && !at('c:a').visible, 'やねの 下');
});
test('屋根の 下の かべの 中に ある 宝箱は ない（2D でも 2.5D でも 見えない）。千年前の 里の 宝箱は 家の 外の 歩ける 地面', () => {
  const bad = [];
  for (const m of Object.values(MAPS)) for (const c of m.chests) if ((m.roofs || []).some((r) => c.x >= r.x && c.y >= r.y && c.x < r.x + r.w && c.y < r.y + r.h) && TILE_INFO[m.tiles[c.y * m.w + c.x]]?.solid) bad.push(`${m.id} ${c.id}`);
  assert.deepEqual(bad, []);
  const m = MAPS.overworld_past, c = m.chests.find((q) => q.id === 'p6_owx0');
  assert.deepEqual([c.x, c.y, c.item, c.n], [40, 97, 'magic_water', 2]);
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [0, -1]]) assert.ok(!TILE_INFO[m.tiles[(c.y + dy) * m.w + c.x + dx]].solid);
});
test('話し合いの 湖の 王さま: 塔の すぐ 北の 2人は 塔に かくれる → すかして 見せる（ほかの 2人は そのまま）', () => {
  const m = MAPS.c13d_lake, top = (x, y) => (TILE_INFO[m.tiles[y * m.w + x]]?.solid && y >= 23 && y <= 26 && x >= 25 && x <= 31 ? 2 : 0);
  const kings = m.npcs.filter((n) => n.id.startsWith('c13d_king_')); assert.equal(kings.length, 4);
  for (const n of kings) assert.equal(shownPart(top, Math.floor(n.x), Math.floor(n.y)) < SEE_UNDER, SEE_NPC.has(n.id), n.id);
  assert.match(src('field.js'), /see: SEE_NPC\.has\(n\.id\)/); assert.equal(SEE_NPC.size, 2);
});
