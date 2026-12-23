// 第139回 D2: 人の 形・よろい・ゴーレム・からくりの こまかい 絵（render/mon-fine-d2*.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAMES, paintMon, hasMonFine } from '../public/js/client/render/mon-fine.js';
import { D2 } from '../public/js/client/render/mon-fine-d2.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';

const ids = Object.keys(D2);

test('110ぴきが 登録されて いて、有名な 作品に 近い 1ぴきは 今の 絵の まま', () => {
  assert.equal(ids.length, 110);
  for (const id of ids) assert.ok(hasMonFine(id), id);
  assert.equal(fineOf('sky_guard'), null);
});

for (const part of [0, 1, 2, 3, 4, 5]) {
  test(`足や ぶきが 地面の 下で 切れない（${part + 1}/6）`, () => {
    for (const id of ids.filter((_, i) => i % 6 === part)) for (let f = 0; f < FRAMES; f++) {
      const m = paintMon({ art: id, f }), row = (m.h - 1) * m.w * 4;
      let n = 0;
      for (let x = 0; x < m.w; x++) if (m.rgba[row + x * 4 + 3] === 255) n++;
      assert.equal(n, 0, `${id} コマ ${f}`);
    }
  });
}
