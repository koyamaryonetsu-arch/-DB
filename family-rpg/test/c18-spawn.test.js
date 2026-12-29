// 第6部 第1章 第1〜3幕の 歩く 魔物。幕は まだ 閉じて いるので、旗だけ true に した 別の node で しらべる（中みは c18-spawn-open.mjs）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('開けた 形: 出る 所・数・戦い・図鑑・素材・場面との 重なり', () => {
  const r = spawnSync(process.execPath, ['--no-warnings', '--import', './test/c18c-open-hook.mjs', '--test-reporter=tap', 'test/c18-spawn-open.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 600000, env: { ...process.env, NODE_TEST_CONTEXT: '' } });
  assert.equal(r.status, 0, r.stdout.split('\n').filter((l) => /^not ok|error:|    at /.test(l)).slice(0, 20).join('\n') + r.stderr.slice(-800));
  assert.ok(/# pass 6/.test(r.stdout), r.stdout.slice(-300));
});
