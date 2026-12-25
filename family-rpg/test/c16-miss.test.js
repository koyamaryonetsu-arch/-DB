// 丘の 話を 見のがした 人と 第2章の はじまり（中身は c16-miss.mjs。旗を 開けた 形）※ ネタバレ注意
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
test('見のがした 人は、旅立ちの 前に オオドンが 話して くれる・「後で」でも 旅立てる', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', 'test/c16-miss.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000 });
  assert.equal(r.status, 0, r.stderr.slice(0, 1500));
});
