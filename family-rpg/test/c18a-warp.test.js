// 第6部 第1章（嵐の 内側）の リレミト・導きの糸・ルーラ・帰り道の羽 ※ ネタバレ注意
//   旗を 開けた 形で ためすので、別の node（c18a-warp.mjs）で 動かす
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ruraPlaceTable } from '../public/js/shared/data/rura-places.js';
import { PART6_C18A_OPEN, C18A_MAP } from '../public/js/shared/maps/c18a-flags.js';

for (const [mode, name] of [['spots', '浜・船の 山・頂上の どの マスからも 出られる。出た 所から、歩いて フウラに 話せば また 入れる'], ['rura', 'ルーラと 羽: 浜 ⇄ 前の 町。浜は、着いた 後だけ 出る'], ['family', '家族: ついて行く・残る・残った 人も 出られる・前の 版の 画面'], ['busy', '場面の とちゅうは 使えない。終わったら 使える'], ['bare', '呪文も 道具も 印も ない 人が 閉じこめられない']]) test(name, { timeout: 600000 }, () => {
  const r = spawnSync(process.execPath, ['--import', './test/c18a-open-hook.mjs', 'test/c18a-warp.mjs', mode], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', timeout: 580000, env: { ...process.env, NODE_TEST_CONTEXT: '' } });
  assert.equal(r.status, 0, r.stdout.slice(-3000) + r.stderr.slice(-3000)); assert.match(r.stdout, /"ok":true/);
});
test('旗の とおり: 浜は 第6部が 開いて いる 時だけ 行き先の 表に ある', () => assert.equal(!!ruraPlaceTable()[C18A_MAP.drift], PART6_C18A_OPEN));
