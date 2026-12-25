// 「幕は 閉じて いる…」の テスト（閉じた 形の 約束）を、旗が 開いた 後も 弱めない ため の 道具
//   旗が 閉じて いる 間 … そのまま ためす ／ 開いて いる … 同じ ファイルの 同じ テストを、別の node で 旗を 閉じた 形（c16-shut-hook.mjs）に して ためす
//   shutForm(import.meta.url, PART5_C16A_OPEN, '下じき: …', () => { … });
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export function shutForm(url, open, name, fn) {
  if (!open) return test(name, fn);
  return test(`${name}（旗を 閉じた 形で）`, () => {
    const r = spawnSync(process.execPath, ['--import', './test/c16-shut-hook.mjs', '--test-reporter=tap', '--test-name-pattern', `^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, fileURLToPath(url)], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', timeout: 170000, env: { ...process.env, NODE_TEST_CONTEXT: '' } });
    assert.equal(r.status, 0, r.stdout.slice(-1800) + r.stderr.slice(-600));
    assert.ok(r.stdout.includes(`ok 1 - ${name}`) && !/（旗を 閉じた 形で）/.test(r.stdout), `閉じた 形で 1つ ためした: ${r.stdout.slice(-600)}`);
  });
}
