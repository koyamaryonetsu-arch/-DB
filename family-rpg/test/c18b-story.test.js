// 第6部 第1章 第2幕「びんの山」の 物語: 字・通し（c18b-story.mjs・c18b-words.mjs を 幕を 開けた 形で べつの node で）※ ネタバレ注意。閉じた 形は c18b-base.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const root = new URL('..', import.meta.url).pathname;
const FILES = ['maps/c18b-names', 'maps/c18b-spots', 'maps/c18b-people', 'data/c18b-objective', 'data/c18b-sees', 'data/story-c18b', 'data/story-c18b-kit', 'data/story-c18b-call', 'data/story-c18b-bin', 'data/story-c18b-side', 'data/story-c18b-play'].map((f) => `public/js/shared/${f}.js`);
const run = (...args) => { const r = spawnSync(process.execPath, ['--import', './test/c18b-open-hook.mjs', ...args], { cwd: root, encoding: 'utf8', timeout: 900000, env: { ...process.env, NODE_TEST_CONTEXT: '' } }); assert.equal(r.status, 0, r.stderr.slice(-1800)); return r.stdout; };
test('字の きまり', () => { for (const f of FILES) { assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f); } });
test('幕を 開けた 形: せりふの 長さ・ことば・ひとこと・選ぶ 所の「やめる 側」・線', () => { assert.match(run('test/c18b-words.mjs'), /"ok":true/); });
for (const [mode, name] of [['one', '1人で 案内から 題の 札まで'], ['two', '2人'], ['late', '後から 来た 3人目'], ['cuts', 'どの 印の あとで 切れても 進める'], ['cut', '場面の とちゅうで リーダー・家族が 切れる'], ['lose', '戦いに 負けても やり直せる'], ['auto', 'だれも 押さなくても 進む'], ['sees', 'リーダーが いない 間は 始まらない・後で 見る'],
  ['errand', 'より道 2つ・1人 1つの 品・7つ目の ドア'], ['obi', '宝箱の 中身・手渡しの 帯と コート（家族 みんな・切れた 後・二重に ならない）'], ['side', '調べる 所・人 ぜんぶ・宝箱・同じ 人が 2人 いない'], ['night', '夜の 声'], ['old', '画面の 版が 古い 人'], ['acts', '幕の 見分け: 章の 番号だけを 答える 画面は 第1幕まで（1人・家族だけ・リーダーだけ・後で 見る）'], ['after', 'ルーラ・リレミト・やめた 所へ もどる・浜の ドア']]) test(`幕を 開けた 形: ${name}`, () => { assert.match(run('test/c18b-story.mjs', mode), /"ok":true/); });
