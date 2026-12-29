// 第6部 第1章 第3幕「帆の下の町」の 物語: 字・通し（c18c-story.mjs・c18c-words.mjs を 幕を 開けた 形で べつの node で）※ ネタバレ注意。閉じた 形は c18c-base.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const root = new URL('..', import.meta.url).pathname;
const FILES = ['maps/c18c-names', 'maps/c18c-spots', 'maps/c18c-people', 'data/c18c-objective', 'data/c18c-sees', 'data/story-c18c', 'data/story-c18c-kit', 'data/story-c18c-guest', 'data/story-c18c-home', 'data/story-c18c-window', 'data/story-c18c-top', 'data/story-c18c-side', 'data/story-c18c-play'].map((f) => `public/js/shared/${f}.js`);
const run = (...args) => { const r = spawnSync(process.execPath, ['--import', './test/c18c-open-hook.mjs', ...args], { cwd: root, encoding: 'utf8', timeout: 900000, env: { ...process.env, NODE_TEST_CONTEXT: '' } }); assert.equal(r.status, 0, r.stderr.slice(-1800)); return r.stdout; };
test('字の きまり', () => { for (const f of FILES) { assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f); } });
test('幕を 開けた 形: せりふの 長さ・ことば・ひとこと・選ぶ 所の「やめる 側」・線', () => { assert.match(run('test/c18c-words.mjs'), /"ok":true/); });
test('いるはずの 人・物が、地図に いる（第1幕〜第3幕。c18-people.test.js を 幕を 開けた 形で）', () => { run('test/c18-people.test.js'); });
test('前からの たのまれごとは、第3幕の 後も 今までどおり（c18b-old-quests.test.js を 幕を 開けた 形で）', () => { run('test/c18b-old-quests.test.js'); });
for (const [mode, name] of [['spots', '人の いる 所に 立てる・話せる'], ['one', '1人で 案内から 題の 札まで'], ['two', '2人'], ['late', '後から 来た 3人目'], ['cuts', 'どの 印の あとで 切れても 進める'], ['cut', '場面の とちゅうで リーダー・家族が 切れる'], ['lose', '戦いに 負けても やり直せる'], ['sees', 'リーダーが いない 間は 始まらない・後で 見る'],
  ['errand', 'より道1（三つの 返事）'], ['gifts', '見た目の 品を 渡す 所'], ['side', '調べる 所・人 ぜんぶ・宝箱・同じ 人が 2人 いない'], ['night', '夜の 声'], ['old', '画面の 版が 古い 人・幕の 見分け'], ['after', 'ルーラ・リレミト・やめた 所へ もどる']]) test(`幕を 開けた 形: ${name}`, () => { assert.match(run('test/c18c-story.mjs', mode), /"ok":true/); });
