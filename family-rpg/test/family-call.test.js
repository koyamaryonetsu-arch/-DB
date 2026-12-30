// 第5部 第2・3章: おくれた 家族を 呼べる・渡し台の 待ち方（旗を 開けた 別の node … family-call.mjs）と、切れて もどった 時に 読んだ 所を くり返さない・同じ 山を さす
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
await import('../public/js/client/game.js'); // 先に 読む（店の 窓が たがいに 読み合う ので 順番が いる）
const { resumeAt, scriptSig, ScriptPlayer } = await import('../public/js/client/ui/script.js');
import { oneWay16, C16BC_GO } from '../public/js/shared/data/c16bc-objective.js';
import { STORY_SCRIPTS } from '../public/js/shared/data/story.js';

test('見せ場の 前に、まだ 来ていない 家族を 呼べる・渡し台は 家族を 先に 待つ', { timeout: 600000 }, () => {
  const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', '--import', './test/c18a-open-hook.mjs', 'test/family-call.mjs'], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', timeout: 580000 });
  assert.equal(r.status, 0, r.stdout.slice(-2000) + r.stderr.slice(-3000)); assert.ok(STORY_SCRIPTS.size);
});

test('第6部 第2章まで 開けた 形でも、表の 場面に 台本と 線が ある', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', '--import', './test/c19b-open-hook.mjs', 'test/family-call.mjs'], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', timeout: 180000, env: { ...process.env, ONLY: 'table' } });
  assert.equal(r.status, 0, r.stdout.slice(-2000) + r.stderr.slice(-3000)); assert.match(r.stdout, /ok table/);
});

const STEPS = [['say', 'ドコ', 'あ'], ['sfx', 'x'], ['actor', 'k', {}], ['say', null, 'い'], ['say', null, 'う'], ['choice', 'どうする', ['はい']]];
test('つなぎ直した 時: 同じ 段なら 読んだ 所の つぎから。ちがう 段・ちがう 人・飛ばす 時は 頭から', () => {
  const msg = { runId: 'r5', n: 2, steps: STEPS }, mark = { runId: 'r5', n: 2, sig: scriptSig(STEPS), who: 'c1', i: 4 };
  assert.equal(resumeAt(mark, msg, 'c1'), 4);
  for (const [m, g, w] of [[null, msg, 'c1'], [mark, { ...msg, n: 3 }, 'c1'], [mark, { ...msg, runId: 'r6' }, 'c1'], [mark, msg, 'c2'], [mark, { ...msg, skip: true }, 'c1'], [mark, { ...msg, steps: [['say', null, 'べつの 話']] }, 'c1']]) assert.equal(resumeAt(m, g, w), 0);
});
test('台本の 画面: とちゅうで 切れて 送り直されても、読んだ 文は 1回だけ・えらぶ 所は もう一度 聞く', async () => {
  const sent = [], seen = [], acts = [], sp = new ScriptPlayer({ me: { id: 'c1' }, net: { send: (m) => sent.push(m) }, field: { finishMoves() {} }, party: null });
  let hold = null; sp.closeDialog = () => {}; sp.step = async (st) => { if (st[0] === 'say') { if (hold && st[2] === hold) await new Promise(() => {}); seen.push(st[2]); } else acts.push(st[0]); return st[0] === 'choice' ? 0 : null; };
  const msg = () => ({ runId: 'r5', n: 2, steps: STEPS }), tick = () => new Promise((r) => setTimeout(r, 5));
  hold = 'う'; sp.enqueue(msg()); await tick(); assert.deepEqual(seen, ['あ', 'い']); assert.equal(sent.length, 0);
  sp.gen += 1; sp.queue = []; sp.running = false; hold = null; // reset（つなぎ直し）
  sp.enqueue(msg()); await tick(); assert.deepEqual(seen, ['あ', 'い', 'う']); assert.equal(sent[0]?.choice, 0); assert.ok(acts.filter((a) => a === 'actor').length === 2, '人は また 出す');
  sp.enqueue(msg()); await tick(); assert.equal(acts.filter((a) => a === 'choice').length, 2, '答えが とどかなかった 時は、もう一度 えらぶ'); assert.equal(seen.length, 3);
});
test('第1幕の あとの 赤い しるし: 谷では 家族みんな 同じ 山を 1つ', () => {
  const W = { kind: 'main', x: 0, y: 36 }, E = { kind: 'main', x: 71, y: 36 }, o = { kind: 'sub', x: 5, y: 5 }, at = (lead, map = 'c16a_valley', text = C16BC_GO) => oneWay16([W, E, o], text, map, lead);
  assert.deepEqual(at({ map: 'c16a_valley', x: 36 }), [W, o]); assert.deepEqual(at({ map: 'c16a_valley', x: 60 }), [E, o]); assert.deepEqual(at({ map: 'c16c_1', x: 3 }), [E, o]); assert.deepEqual(at({ map: 'c16b_1', x: 60 }), [W, o]); assert.deepEqual(at(null), [W, o]);
  assert.equal(at(null, 'c16b_1').length, 3); assert.equal(at(null, 'c16a_valley', '別の目標').length, 3);
});
