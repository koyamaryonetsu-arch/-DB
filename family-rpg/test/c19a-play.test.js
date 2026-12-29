// 第6部 第2章 第1幕の しかけ（育つ道・葉の 舟・根の 海の 舟）を 本物の サーバーで（c19a-play.mjs を 幕を 開けた 形で べつの node で）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
const root = new URL('..', import.meta.url).pathname;
test('しかけ: 1人・4人・はなれて いる 時・切れた 時・入れ直した 時も、だれも 取りのこさない', () => { const r = spawnSync(process.execPath, ['--import', './test/c19a-open-hook.mjs', 'test/c19a-play.mjs'], { cwd: root, encoding: 'utf8', timeout: 600000, env: { ...process.env, NODE_TEST_CONTEXT: '' } }); assert.equal(r.status, 0, r.stderr.slice(-3000)); assert.match(r.stdout, /"ok":true/); });
