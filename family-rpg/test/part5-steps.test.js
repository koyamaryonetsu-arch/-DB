// 第158回（まとめ役）: 第5部の 幕を 1つずつ 開けた 時、前の 幕を 終えて 待って いた 人の 目標が「続きはアップデートで！」の まま のこらない（中みは test/part5-steps.mjs。旗の 形ごとに べつの node）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
const run = (step, ...a) => { const r = spawnSync(process.execPath, ['test/part5-steps.mjs', ...a], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, STEP: step }, encoding: 'utf8', timeout: 120000 }); assert.equal(r.status, 0, r.stderr.slice(-800)); return JSON.parse(r.stdout.trim().split('\n').at(-1)); };
const A = '15a', B = `${A},15b`, C = `${B},15c`, D = `${C},15d`, E = `${D},16a`, F = `${E},16b`, G = `${E},16c`, H = `${F},16c`, I = `${H},16d`, J = `${I},17a`, K = `${J},17b`, L = `${K},17c`;
// [前の 形, つぎの 形]（前の 形の 幕を ぜんぶ 終えた 人）
const PAIRS = [['', A], [A, B], [B, C], [C, D], [D, E], [E, F], [E, G], [E, H], [F, H], [G, H], [H, I], ['', I], [D, I], [E, I], [I, J], ['', J], [G, J], [J, K], [I, K], ['', K], [K, L], [J, L], ['', L]];
for (const [from, to] of PAIRS) test(`${from.split(',').at(-1) || '第4部'} まで 終えた 人 → ${to.split(',').at(-1)} が 開く`, () => {
  const was = run(from, 'make', from), r = run(to, 'read', from, was.obj);
  assert.ok(!/続きはアップデートで/.test(r.obj), r.obj); assert.equal(r.obj, r.want); assert.ok(r.marks.some(([, n]) => n > 0) || from === D, `印: ${JSON.stringify(r.marks)}`);
  assert.equal(run(from, 'read', from, was.obj).obj, was.obj, '開く 前は かわらない');
});
