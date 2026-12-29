// 第6部 第2章 第1幕の 物語: 字・通し・まわり（c19a-story.mjs・c19a-words.mjs・c19a-side.mjs を 幕を 開けた 形で べつの node で）・閉じた 形（c19a-shut.mjs）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const root = new URL('..', import.meta.url).pathname, FILES = ['maps', 'data'].flatMap((d) => readdirSync(`${root}public/js/shared/${d}`).filter((f) => /^(story-)?c19a.*\.js$/.test(f)).map((f) => `public/js/shared/${d}/${f}`));
const run = (args, env = {}) => { const r = spawnSync(process.execPath, ['--import', './test/c19a-open-hook.mjs', ...args], { cwd: root, encoding: 'utf8', timeout: 900000, env: { ...process.env, NODE_TEST_CONTEXT: '', ...env } }); assert.equal(r.status, 0, r.stderr.slice(-1800)); return r.stdout; };
test('字の きまり', () => { assert.ok(FILES.length >= 15, `${FILES.length}`); for (const f of FILES) { if (!/c19a-(looks|flags|rows)\.js$/.test(f)) /* 字の 無い 物 */ assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f); } });
test('幕を 閉じて いる 間: 地図・人・台本・目標・しおり・一言に 1つも 出ない', () => { assert.match(run(['test/c19a-shut.mjs'], { C19A_SHUT: '1' }), /"ok":true/); });
test('幕を 開けた 形: せりふの 長さ・ことば・ひとこと・選ぶ 所の「やめる 側」・線', () => { assert.match(run(['test/c19a-words.mjs']), /"ok":true/); });
test('いるはずの 人・物が、地図に いる（c18-people.test.js を 幕を 開けた 形で）', () => { run(['test/c18-people.test.js']); });
test('前からの たのまれごとは、この 幕の 後も 今までどおり（c18b-old-quests.test.js を 幕を 開けた 形で）', () => { run(['test/c18b-old-quests.test.js']); });
for (const [mode, name] of [['one', '1人で 始めから 幕の 終わりまで（どちらの 島が 先でも）'], ['two', '2人'], ['late', '後から 来た 人'], ['cuts', 'どの 印の あとで 切れても 進める'], ['cut', '場面の とちゅうで リーダー・家族が 切れる']]) test(`幕を 開けた 形: ${name}`, () => { assert.match(run(['test/c19a-story.mjs', mode]), /"ok":true/); });
for (const [mode, name] of [['lose', '準備に もどる・戦いに 負けても やり直せる'], ['sees', 'リーダーが いない 間は 始まらない・後で 見る'], ['side', '調べる 所・人 ぜんぶ・宝箱・同じ 人が 2人 いない'], ['fuda', 'より道1'], ['uta', 'より道2'], ['night', '夜の 声'], ['before', '前からの 用事・手がかりは、新しい 一言で 消えない'], ['old', '画面の 版が 古い 人'], ['after', 'ルーラ・リレミト・羽・糸・やめた 所へ もどる']]) test(`幕を 開けた 形: ${name}`, () => { assert.match(run(['test/c19a-side.mjs', mode]), /"ok":true/); });
