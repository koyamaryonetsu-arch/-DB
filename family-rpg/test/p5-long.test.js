// 第5部を つないで 通す（第1章の 終わり → 第2章 → 第3章の 終わり。旗を 開けた 形。取りこみ p5-int3）※ ネタバレ注意
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

for (const [args, name] of [[['long1'], '1人'], [['long2'], '2人'], [['long1', 'restart'], '1人・幕ごとに サーバーを 止めて 入り直す'], [['long2', 'restart'], '2人・幕ごとに サーバーを 止めて 入り直す']]) {
  test(`第1章の 終わり → 第3章の 終わり: ${name}`, () => {
    const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', 'test/p5-long.mjs', ...args], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 300000 });
    assert.equal(r.status, 0, r.stderr.slice(0, 1500));
    const o = JSON.parse(r.stdout.trim().split('\n').pop());
    assert.equal(o.log.length, 9); assert.equal(o.runs, args[1] ? 9 : 0); assert.ok(!o.log.some((l) => /アップデート/.test(l[2])), 'つづけて 遊んでも「続きは アップデートで」の まま に ならない');
  });
}
