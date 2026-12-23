// 第139回 D1: けもの・鳥・虫・カニ・竜の こまかい 絵（render/mon-fine-d1*.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAMES, paintMon } from '../public/js/client/render/mon-fine.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { D1 } from '../public/js/client/render/mon-fine-d1.js';
import { D1B } from '../public/js/client/render/mon-fine-d1b.js';

const ALL = { ...D1, ...D1B }, ids = Object.keys(ALL);

test('1回目 32ひき・2回目 33ひきが とうろくされ、色ちがいの 子（コインうさぎ など）も こまかい 絵に なる', () => {
  assert.equal(Object.keys(D1).length, 32);
  assert.equal(ids.length, 65);
  for (const id of ids) assert.equal(fineOf(id)?.art, id);
  assert.equal(new Set(ids.map((id) => ALL[id].paint)).size, 65); // 同じ 絵の 使いまわしは ない
});

for (const part of [0, 1]) test(`どの コマも 足もとの 下で 切れない（倒れた 時も。${part + 1}/2）`, () => {
  for (const id of ids.filter((_, i) => i % 2 === part)) for (let f = 0; f < FRAMES; f++) {
    const m = paintMon({ art: id, f });
    let cut = 0;
    for (let x = 0; x < m.w; x++) if (m.rgba[((m.h - 1) * m.w + x) * 4 + 3] === 255) cut++;
    assert.equal(cut, 0, `${id} コマ ${f}`);
  }
});
