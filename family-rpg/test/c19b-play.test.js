// 第6部 第2章 第2幕の しかけ（残り足・ふいご・根の 海の 筋）を 本物の サーバーで（c19b-play.mjs を 幕を 開けた 形で べつの node で）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
const root = new URL('..', import.meta.url).pathname;
test('しかけ: 1人・2人・自動追跡・切れた 時・入れ直した 時・でたらめに 歩いた 時も、だれも 取りのこさない', () => { const r = spawnSync(process.execPath, ['--import', './test/c19b-open-hook.mjs', 'test/c19b-play.mjs'], { cwd: root, encoding: 'utf8', timeout: 600000, env: { ...process.env, NODE_TEST_CONTEXT: '' } }); assert.equal(r.status, 0, r.stderr.slice(-1800)); assert.match(r.stdout, /"ok":true/); });
