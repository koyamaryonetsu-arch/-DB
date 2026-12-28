// 第6部 第1章 第1幕「鳥のいない朝」（第173回 物語の 係）: 字・通し（test/c18a-play.mjs・c18a-words.mjs を 幕を 開けた 形で べつの node で）。閉じた 形は c18a-base.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const root = new URL('..', import.meta.url).pathname;
const FILES = ['maps/c18a-names', 'maps/c18a-spots', 'maps/c18a-people', 'data/c18a-objective', 'data/story-c18a', 'data/story-c18a-kit', 'data/story-c18a-in', 'data/story-c18a-side', 'data/gift18', 'world/wind18'].map((f) => `public/js/shared/${f}.js`);
const run = (...args) => { const r = spawnSync(process.execPath, ['--import', './test/c18a-open-hook.mjs', ...args], { cwd: root, encoding: 'utf8', timeout: 500000, env: { ...process.env, NODE_TEST_CONTEXT: '' } }); assert.equal(r.status, 0, r.stderr.slice(-1500)); return r.stdout; };
test('字の きまり', () => { for (const f of FILES) { assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f); } });
test('幕を 開けた 形: せりふの 長さ・ことば・ひとこと・選ぶ 所の「やめる 側」・線', () => { assert.match(run('test/c18a-words.mjs'), /"ok":true/); });
for (const [mode, name] of [['one', '1人で 野営地の 夜から 題の 札まで'], ['two', '2人'], ['cuts', 'どの 印の あとで 切れても 進める'], ['cut', '場面の とちゅうで リーダーが 切れる: 家族は 自由に・もどったら つづき'], ['lose', '戦いに 負けても やり直せる'], ['stay', '戦いの 前の「準備をしてから」は 手前へ 下がる だけ'],
  ['old', '前の 版の 画面'], ['night', '桟橋の 旗の 番: 昼は 子ども・夜は 母'], ['miss', 'リーダーが 見ないで 進まない・後で 見る'], ['free', '布の 名前: 放って おいた・切れた 人は ハギレ'], ['gust', '突風: 前ぶれ → HPと 足場・綱で 止まる・帆の とびら'], ['side', 'ドア・ぼうし・青い 帆の 船・風見・羽・調べる 所 ぜんぶ'], ['coat', '宝箱の 中身・手渡しの コート（家族 みんな・切れた 後・二重に ならない）'], ['after', 'ルーラ・羽・リレミト・糸・また 行ける・やめた 所へ もどる']]) test(`幕を 開けた 形: ${name}`, () => { assert.match(run('test/c18a-play.mjs', mode), /"ok":true/); });
