// 第5部 第3章（閉じた 幕）: どの 段で 切れても、もどったら 自分で 進める（中みは test/c17-cut-short.mjs。全部を 切るのは node --import ./test/c17c-open-hook.mjs test/cut-every.mjs c17a [--two]）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

for (const id of ['c17a', 'c17b', 'c17c', 'c17c_own', 'c17d']) test(`${id}: 切れても 進める`, () => {
  const o = execFileSync(process.execPath, ['--import', `./test/${id === 'c17d' ? 'c17d' : 'c17c'}-open-hook.mjs`, 'test/c17-cut-short.mjs', id], { encoding: 'utf8', timeout: 900000, cwd: new URL('..', import.meta.url) });
  assert.ok(JSON.parse(o.trim().split('\n').at(-1)).ok);
});
