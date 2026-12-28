// 第6部 第1章 第3幕の しかけ（張る・ゆるめる 帆・破れ目・引っ越し屋・夜の 屋根番）: 幕を 開けた 形で べつの node で（c18c-play-run.mjs）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { FIXED18, HH, HIKKOSHI18, HW, move18, solve18, solved18 } from '../public/js/shared/hikkoshi18.js';
import { TEAR18C, slipAt, tearAt } from '../public/js/shared/c18c-rules.js';
import { playScripts18c } from '../public/js/shared/data/story-c18c-play.js';

const root = new URL('..', import.meta.url).pathname;
test('引っ越し屋: 5問とも とける・いちばん 少ない 手は 表の とおり・うその 並びは 通らない', () => {
  assert.equal(HIKKOSHI18.length, 5);
  HIKKOSHI18.forEach((q, n) => {
    assert.equal(q.s.length, HW * HH); assert.ok(!q.ok(q.s)); const r = solve18(q.s, q.ok); assert.equal(r?.d, q.best, `${n + 1}問目`); assert.ok(solved18(n, r.end)); assert.ok(!solved18(n, q.s)); assert.ok(!solved18(n, '')); assert.ok(!solved18(n, r.end.replace('.', 'x'))); assert.ok([...q.want].length <= 26, q.want);
    const i = [...r.end].findIndex((c) => FIXED18.includes(c)); if (i >= 0) { const l = [...r.end], j = l.indexOf('.'); [l[i], l[j]] = [l[j], l[i]]; assert.ok(!solved18(n, l.join('')), '柱は 動かない'); assert.equal(move18(q.s, [...q.s].findIndex((c) => FIXED18.includes(c)), 1, 0), null); }
  });
});
test('破れ目: 休み → 合図 → 風。すべる 向きは 底へ', () => {
  const t = { x: 3, y: 7 }, n = [0, 0, 0], C = TEAR18C.calm + TEAR18C.warn + TEAR18C.fall; for (let i = 0; i < C; i += 10) n[tearAt(t, 1e6 + i)] += 10; assert.deepEqual(n, [TEAR18C.calm, TEAR18C.warn, TEAR18C.fall]);
  const p = { pit: { x: 10, y: 10 } }, v = slipAt(p, 6.5, 10.5); assert.ok(v.x > 0 && Math.abs(v.y) < 1e-9); assert.equal(slipAt(p, 10.5, 10.5), null); assert.equal(slipAt({}, 1, 1), null);
});
test('閉じて いる 間は 台本が 空', () => { const x = { flag: () => true, char: {}, c: {} }; for (const f of Object.values(playScripts18c(false))) assert.deepEqual(f(x), []); });
for (const [m, name] of [['sail', '帆の 面: すぐ かわる・はずむ・いつでも 下りられる・切れる・ほかの 冒険'], ['tear', '破れ目: 合図 → 痛くて 下の 階へ・たおれない'], ['house', '引っ越し屋: やめる・切れる・家族が 続ける・品は 1回'], ['yane', '夜の 屋根番: 3つの 波・守る・ほどける・必ず 終わる'], ['lost', '夜の 屋根番: 負け・抜ける・切れる']]) {
  test(name, () => { const r = spawnSync(process.execPath, ['--import', './test/c18c-open-hook.mjs', 'test/c18c-play-run.mjs', m], { cwd: root, encoding: 'utf8', timeout: 240000 }); assert.equal(r.status, 0, `${r.stdout.slice(-400)}\n${r.stderr.slice(-1800)}`); assert.match(r.stdout, /"ok":true/); });
}
