// 第6部 第1章 第1〜4幕・第2章 第1幕の 歩く 魔物。幕は まだ 閉じて いるので、旗だけ true に した 別の node で しらべる（中みは c18-spawn-open.mjs）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

for (const [hook, n] of [['c18c-open-hook', 6], ['c18d-open-hook', 7], ['c19a-open-hook', 8]]) test(`開けた 形: 出る 所・数・戦い・図鑑・素材・場面との 重なり（${hook}）`, () => {
  const r = spawnSync(process.execPath, ['--no-warnings', '--import', `./test/${hook}.mjs`, '--test-reporter=tap', 'test/c18-spawn-open.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 600000, env: { ...process.env, NODE_TEST_CONTEXT: '' } });
  assert.equal(r.status, 0, r.stdout.split('\n').filter((l) => /^not ok|error:|    at /.test(l)).slice(0, 20).join('\n') + r.stderr.slice(-800));
  assert.ok(r.stdout.includes(`# pass ${n}`), r.stdout.slice(-300));
});
