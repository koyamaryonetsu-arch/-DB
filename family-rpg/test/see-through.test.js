// 2.5D で 手前の かべに かくれる 宝箱: さかさのピラミッドの 天じょうの 宝箱が 見える ように、かくれた 所を すかして 見せる（render/see-through.js・field3d.js の see）
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../public/js/shared/maps/index.js';
import { TILE_INFO } from '../public/js/shared/tiles.js';
import { shownPart, SEE_UNDER } from '../public/js/client/render/see-through.js';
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
  assert.match(src('field.js'), /see: !!m\.c9cPyr/); assert.match(src('render/field3d.js'), /if \(e\.see && this\.behindWall\(e\)\)/);
});
