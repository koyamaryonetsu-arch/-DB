// 歩く ふだんの 魔物の「出し忘れ」を 見つける: zoneAt が 出現表の 名前を 返す 地図は、spawnCounts に その 名前が ある（無いと、出現表が あっても 1匹も 出ない）
//   新しい 地図を 作って ここで 落ちたら: 地図に spawnCounts を 入れる。わざと 出さない 所だけ、わけを そえて NONE へ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';

const NONE = {
  sink_ruin_7f: 'いちばん 下の ボスの 階。魔物は 出さない（maps/sink-ruin.js の SPAWNS。zoneAt の 式だけ 上の 階と 同じ）',
};
export function missing() {
  const bad = [];
  for (const m of Object.values(MAPS)) {
    if (typeof m.zoneAt !== 'function' || NONE[m.id]) continue; const l = new Set();
    for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) { if (isBlocked(m, x, y, () => false)) continue; const z = m.zoneAt(x, y); if (z && ENCOUNTER_TABLES[z] && m.spawnCounts?.[z] === undefined) l.add(z); }
    for (const z of l) bad.push(`${m.id} の ${z}`);
  }
  return bad;
}
if (process.env.SPAWN_ALL === '1') { console.log(JSON.stringify({ bad: missing(), maps: Object.keys(MAPS).filter((k) => k.startsWith('c18')).length })); } else {
  test('出現表の 名前を 返す 地図には、spawnCounts が ある（今 遊べる 形）', () => { assert.deepEqual(missing(), []); for (const id of Object.keys(NONE)) assert.ok(MAPS[id], `${id} は もう 無い`); });
  for (const [hook, least] of [['c18c-open-hook', 15], ['c18d-open-hook', 31]]) test(`まだ 閉じて いる 幕も、開けた 形で 同じ（${hook}）`, () => {
    const r = spawnSync(process.execPath, ['--no-warnings', '--import', `./test/${hook}.mjs`, 'test/spawn-counts.test.js'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 300000, env: { ...process.env, SPAWN_ALL: '1', NODE_TEST_CONTEXT: '' } });
    assert.equal(r.status, 0, r.stderr.slice(-800)); const o = JSON.parse(r.stdout.trim().split('\n').at(-1)); assert.deepEqual(o.bad, []); assert.ok(o.maps >= least, `${hook} ${o.maps}`);
  });
}
