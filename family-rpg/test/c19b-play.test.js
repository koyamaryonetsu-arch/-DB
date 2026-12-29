// 第6部 第2章 第2幕の しかけ（残り足・ふいご・根の 海の 筋）を 本物の サーバーで（c19b-play.mjs を 幕を 開けた 形で べつの node で）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
const root = new URL('..', import.meta.url).pathname, run = (f, env = {}) => { const r = spawnSync(process.execPath, ['--import', './test/c19b-open-hook.mjs', f], { cwd: root, encoding: 'utf8', timeout: 600000, env: { ...process.env, NODE_TEST_CONTEXT: '', ...env } }); assert.equal(r.status, 0, r.stderr.slice(-1800)); assert.match(r.stdout, /"ok":true/); };
test('幕を 閉じて いる 間: 地図・舟着き・人・ルーラ・しおりに 1つも 出ない', () => run('test/c19b-shut.mjs', { C19B_SHUT: '1' }));
test('しかけ: 1人・2人・自動追跡・切れた 時・入れ直した 時・でたらめに 歩いた 時も、だれも 取りのこさない', () => run('test/c19b-play.mjs'));
