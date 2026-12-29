// 第6部 第4幕: 歩く ふだんの 魔物（maps/c18d.js の ROAM18D）。出る 設計の 地図には 出る・人と 出入り口と ボスの 前には 出ない・うろには 出ない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('第4幕: 森と 幹に 魔物が 歩き、人・出入り口・ボスの 前・うろには 出ない（旗を 開けた 形で）', { timeout: 300000 }, () => {
  const r = spawnSync(process.execPath, ['--import', './test/c18d-open-hook.mjs', 'test/c18d-roam.mjs'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout.slice(-1500) + r.stderr.slice(-3000)); assert.match(r.stdout, /"ok":true/);
});
