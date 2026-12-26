// 第3章: 物語の リーダーが 見ない まま 進まない（中は test/c17-owner.mjs。旗を 開けた 形なので べつの node で）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

for (const [mode, name] of [
  ['table', '後で 見る 場面: どれも 話が あって、見ると もとの 所へ もどる・品は ふえない'],
  ['climb', '首長から 登った 時は、船に 着く だけ。そろってから つづきが 始まる'],
  ['deck', '甲板の 話は、リーダーが その場に いないと 始まらない'],
  ['town', '最後の 場面だけは、町に いる 家族も 呼ぶ'],
]) test(name, { timeout: 600000 }, () => {
  const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', 'test/c17-owner.mjs', mode], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', timeout: 580000 });
  assert.equal(r.status, 0, r.stdout.slice(-2000) + r.stderr.slice(-3000)); assert.ok(r.stdout.includes('"ok":true'));
});
