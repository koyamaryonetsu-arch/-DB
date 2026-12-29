// 第6部 第1章 第4幕「からの巣」の 物語: 字・通し・まわり（c18d-story.mjs・c18d-words.mjs・c18d-side.mjs を 幕を 開けた 形で べつの node で）・閉じた 形（c18d-shut.mjs）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { TON18D, doors16 } from '../public/js/shared/data/story-c18d-doors.js';

const root = new URL('..', import.meta.url).pathname, FILES = ['maps', 'data'].flatMap((d) => readdirSync(`${root}public/js/shared/${d}`).filter((f) => /^(story-)?c18d.*\.js$/.test(f)).map((f) => `public/js/shared/${d}/${f}`));
const run = (args, env = {}) => { const r = spawnSync(process.execPath, ['--import', './test/c18d-open-hook.mjs', ...args], { cwd: root, encoding: 'utf8', timeout: 900000, env: { ...process.env, NODE_TEST_CONTEXT: '', ...env } }); assert.equal(r.status, 0, r.stderr.slice(-1800)); return r.stdout; };
test('字の きまり', () => { assert.ok(FILES.length >= 15, `${FILES.length}`); for (const f of FILES) { if (!/c18d-(looks|rooms)\.js$/.test(f)) /* 字の 無い 物 */ assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f); } });
test('幕を 閉じて いる 間: 地図・人・台本・目標・しおり・一言に 1つも 出ない', () => { assert.match(run(['test/c18d-shut.mjs'], { C18D_SHUT: '1' }), /"ok":true/); });
test('幕を 開けた 形: せりふの 長さ・ことば・ひとこと・選ぶ 所の「やめる 側」・線', () => { assert.match(run(['test/c18d-words.mjs']), /"ok":true/); });
test('戸の 音は 十六。灯が 止まる 時こく・弦の 数は、絵と 曲と 同じ', async () => {
  assert.equal(TON18D.length, 16); const { MACHI18D } = await import('../public/js/client/render/c18d-cut-machi.js'), { doorsLevel } = await import('../public/js/client/audio-c18d.js');
  assert.deepEqual(TON18D.map((s) => s.toFixed(1)), [...MACHI18D.ton].map((s) => s.toFixed(1))); for (let k = 0; k <= 16; k++) assert.equal(doors16(k), doorsLevel(k), `${k}軒`);
});
test('いるはずの 人・物が、地図に いる（c18-people.test.js を 幕を 開けた 形で）', () => { run(['test/c18-people.test.js']); });
test('前からの たのまれごとは、第4幕の 後も 今までどおり（c18b-old-quests.test.js を 幕を 開けた 形で）', () => { run(['test/c18b-old-quests.test.js']); });
for (const [mode, name] of [['spots', '人の いる 所に 立てる・話せる'], ['one', '1人で 始めから 題の 札まで'], ['two', '2人'], ['late', '後から 来た 3人目'], ['cuts', 'どの 印の あとで 切れても 進める'], ['cut', '場面の とちゅうで リーダー・家族が 切れる']]) test(`幕を 開けた 形: ${name}`, () => { assert.match(run(['test/c18d-story.mjs', mode]), /"ok":true/); });
for (const [mode, name] of [['lose', '戦いに 負けても・準備に もどっても やり直せる'], ['sees', 'リーダーが いない 間は 始まらない・後で 見る'], ['side', '調べる 所・人 ぜんぶ・宝箱・同じ 人が 2人 いない'], ['nest', 'より道1（落ちた 巣）'], ['tabi', 'より道2（旅じたく。順番は 自由）'], ['ooiki', 'より道3（大息づまり）'], ['gifts', '見た目の 品を 渡す 所・宝箱の 中身'], ['night', '夜の 声'], ['before', '前からの 用事・手がかりは、新しい 一言で 消えない'], ['old', '画面の 版が 古い 人・幕の 見分け'], ['after', 'ルーラ・リレミト・羽・糸・やめた 所へ もどる']]) test(`幕を 開けた 形: ${name}`, () => { assert.match(run(['test/c18d-side.mjs', mode]), /"ok":true/); });
