// 第139回 D1: けもの・鳥・虫・カニ・竜の こまかい 絵（render/mon-fine-d1*.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAMES, paintMon } from '../public/js/client/render/mon-fine.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { D1 } from '../public/js/client/render/mon-fine-d1.js';

const ids = Object.keys(D1);

test('32ひきが とうろくされ、色ちがいの 子（コインうさぎ など）も こまかい 絵に なる', () => {
  assert.equal(ids.length, 32);
  for (const id of ids) assert.equal(fineOf(id)?.art, id);
  assert.equal(new Set(ids.map((id) => D1[id].paint)).size, 32); // 同じ 絵の 使いまわしは ない
});

test('どの コマも 足もとの 下で 切れない（倒れた 時も）', () => {
  for (const id of ids) for (let f = 0; f < FRAMES; f++) {
    const m = paintMon({ art: id, f });
    let cut = 0;
    for (let x = 0; x < m.w; x++) if (m.rgba[((m.h - 1) * m.w + x) * 4 + 3] === 255) cut++;
    assert.equal(cut, 0, `${id} コマ ${f}`);
  }
});
