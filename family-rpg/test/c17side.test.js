// 第159回: 第5部 第3章の より道（風鈴合わせ a29・ご先祖さがし a30）。閉じて いる 間は 何も かわらない・ふしの 数・文字・遊びの 通し（c17side-play.mjs を べつの node で）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { MAPS } from '../public/js/shared/maps/index.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { QV_MEET } from '../public/js/shared/data/quests-v2.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { PART5_C17A_OPEN } from '../public/js/shared/maps/c17a-flags.js';
import { PART5_C17B_OPEN } from '../public/js/shared/maps/c17b-flags.js';
import { GUESS17B } from '../public/js/shared/maps/c17b-names.js';
import { QV_MEET_C17A, QV_MEET_C17B } from '../public/js/shared/data/quests-c17.js';
import { TALK_C17A, TALK_C17B, ANC30, END_C17A, END_C17B, tale30 } from '../public/js/shared/data/quests-c17-scripts.js';
import { LEAF29, ROBO29, TUNE_LEN, openTune, packTune, tuneText } from '../public/js/shared/c17side.js';
import { C17SIDE_SPECIALS, paintC17sideSpecial } from '../public/js/client/render/c17side-art.js';
import { checkFile } from '../tools/kanji-check.mjs';

const root = new URL('..', import.meta.url).pathname;
test('閉じて いる 間は、人・台本・クエストが ふえない', { skip: PART5_C17A_OPEN || PART5_C17B_OPEN }, () => {
  assert.ok(!QV_MEET.some((q) => /^a(29|30)$/.test(q.id))); assert.ok(!Object.keys(SCRIPTS).some((k) => /^c17s_|qv_a(29|30)/.test(k)));
  assert.ok(!Object.values(MAPS).some((m) => m.npcs.some((n) => /^c17s_|qv_a(29|30)/.test(n.id))));
});
test('ふし: 6つの 音 ↔ 数 1つ（ぜんぶ もどる）・おかしな 数は null', () => {
  const N = LEAF29.length ** TUNE_LEN, seen = new Set();
  for (let v = 1; v <= N; v++) { const l = openTune(v); assert.equal(l.length, TUNE_LEN); if (v % 97 === 0 || v < 9 || v > N - 9) assert.equal(packTune(l), v); seen.add(l.join('')); } assert.equal(seen.size, N);
  for (const v of [0, N + 1, -1, 1.5, NaN, undefined, null, 'x', {}]) assert.equal(openTune(v), null); for (const l of [null, [], [0, 1, 2], [0, 1, 2, 3, 4, 5], [0, 0, 0, 0, 0, 'a']]) assert.equal(packTune(l), 0);
  assert.equal(new Set(LEAF29.map((q) => q.mark)).size, 5); assert.equal(new Set(LEAF29.map((q) => q.hz)).size, 5); assert.deepEqual(ROBO29.map((l) => l.length), [3, 4, 5]); assert.equal(tuneText([0, 4]), '● ★');
});
test('ご先祖: 5つ・本筋の 4つと べつの 番号と 竜・答えは 3つから 1つ・ヒントは まちがえられる 数だけ', () => {
  assert.equal(ANC30.length, 5); assert.ok(ANC30.every((q, i) => !i || q.n > ANC30[i - 1].n), '入り口から 奥へ'); const names = new Set(Object.getOwnPropertyNames(MONSTERS).map((k) => MONSTERS[k].name)) /* 閉じて いる 幕の 魔物も */;
  for (const q of ANC30) { assert.ok(!GUESS17B.some((g) => g.n === q.n)); assert.equal(MONSTERS[q.mon].name, q.a); assert.equal(new Set([q.a, ...q.no]).size, 3); assert.ok(q.no.every((n) => names.has(n)), q.no.join()); assert.equal(q.hint.length, 2); }
});
test('文: この 先の ひみつ・さびしい 言葉を 出さない・1行 24字まで', () => {
  const all = JSON.stringify([QV_MEET_C17A, QV_MEET_C17B, TALK_C17A, TALK_C17B, END_C17A.a29([0, 1, 2, 3, 4, 0], false), END_C17A.a29([0, 1, 2, 3, 4, 0], true), END_C17B.a30(), ANC30.map((_, i) => tale30(i))]); assert.ok(!/ゼロバン|0番|ただいま|船|消えた|さようなら|もう会えない|死|カイ[^ガ]/.test(all.replaceAll('カイガメ', '')), all.match(/ゼロバン|0番|ただいま|船|消えた|死/)?.[0]);
  for (const l of [...TALK_C17A.a29.ask, ...TALK_C17A.a29.yes, ...TALK_C17B.a30.ask, ...TALK_C17B.a30.yes, ...ANC30.flatMap((q) => [...q.hint, ...q.tale]), ...[...END_C17A.a29([0, 1, 2, 3, 4, 0], false), ...END_C17B.a30()].filter((q) => q[0] === 'say').map((q) => q[2])]) for (const r of l.split('\n')) assert.ok([...r].length <= 24, r);
  for (const f of ['shared/data/quests-c17.js', 'shared/data/quests-c17-scripts.js', 'shared/world/qv-scenes-c17side.js', 'shared/c17side.js', 'shared/maps/c17side.js']) assert.deepEqual(checkFile(`${root}public/js/${f}`).map((r) => r.detail), [], f);
});
test('絵: 人・風鈴・5枚の 葉（鳴る・光る）が ぜんぶ ある・まちがった 名前は ない', () => {
  for (const k of C17SIDE_SPECIALS) for (const f of [0, 1]) { const p = paintC17sideSpecial(k, 'down', f)?.done; assert.ok(p && p.w > 8 && p.px.some((v) => v), k); }
  for (const k of ['c17sx_leaf6', 'c17sx_leaf1_x', 'c17sx_', 'c17x_robo']) assert.equal(paintC17sideSpecial(k, 'down', 0), null); for (const q of [...QV_MEET_C17A, ...QV_MEET_C17B]) assert.ok(C17SIDE_SPECIALS.includes(q.sprite));
  assert.ok(/startsWith\('tone:'\)/.test(readFileSync(`${root}public/js/client/audio.js`, 'utf8')), '台本の 音');
});
test('通し: 1・2・5人、まちがえ・作り直し・途中で はなれる・切れる・風鈴・もう一度', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c17b-open-hook.mjs', 'test/c17side-play.mjs'], { cwd: root, encoding: 'utf8', timeout: 300000 });
  assert.equal(r.status, 0, r.stderr.slice(-1500)); assert.ok(r.stdout.includes('@@'));
});
