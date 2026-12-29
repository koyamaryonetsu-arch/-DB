// 第6部 第1章 第4幕の 戦いと 品。幕は まだ 閉じて いるので、旗だけ true に した 別の node で しらべる（中みは c18d-b-open.mjs）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('開けた 形: 魔物・借り巣・息づまり・大息づまり・品・画面・技の 絵・強さ', () => {
  const r = spawnSync(process.execPath, ['--no-warnings', '--import', './test/c18d-open-hook.mjs', '--test-reporter=tap', 'test/c18d-b-open.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 900000, env: { ...process.env, C18A_SIM: '1', NODE_TEST_CONTEXT: '' } });
  assert.equal(r.status, 0, r.stdout.split('\n').filter((l) => /^not ok|error:|    at /.test(l)).slice(0, 20).join('\n') + r.stderr.slice(-800));
  assert.ok(/# pass 14/.test(r.stdout));
});
