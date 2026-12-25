// 番号の 大地の 間に 町へ 飛んで、もどって、話を つづける（中は test/c17-fly.mjs。旗を 開けた 形なので べつの node で）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

for (const [mode, name] of [
  ['trip', '1人: 名前を 1つ よぶ たびに 町へ 行って もどる（羽で 野営地・村・谷・森、船で 海岸）→ 終わりまで'],
  ['stage', '1人: どの しるしの 所でも 町へ 飛んで、町で 切れて、入り直して、もどって → 終わりまで'],
  ['both', '2人: いっしょに 飛んで、いっしょに もどって → 終わりまで'],
  ['helper', '手伝いの 人だけ 飛ぶ: リーダーは 待たされずに 終わりまで・とちゅうで もどっても 終わりまで'],
  ['leader', 'リーダーだけ 飛ぶ: のこった 家族が 名前を よべる・もどって 終わりまで'],
  ['cut', '2人で 町に いる 間に どちらかが 切れる → もどって 終わりまで'],
]) test(name, { timeout: 1200000 }, () => {
  const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', 'test/c17-fly.mjs', mode], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', timeout: 1180000 });
  assert.equal(r.status, 0, r.stdout.slice(-2000) + r.stderr.slice(-3000)); assert.ok(r.stdout.includes('"ok":true'));
});
