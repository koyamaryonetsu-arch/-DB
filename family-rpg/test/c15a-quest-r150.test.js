// 第5部 第1章 第1幕の 攻めの クエスト 3つ（a14 足跡・a15 ものさし・a16 当番表）と 天気（第150回 物語の 係）
//   幕は 閉じた まま なので、旗を 開けた べつの node で 遊ぶ（test/c15a-quest-play.mjs）。閉じて いる 間は 表に 出ない ことも ここで 見る
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PART5_C15A_OPEN } from '../public/js/shared/maps/c15a-flags.js';
import { QV_MEET } from '../public/js/shared/data/quests-v2.js';
import { QV_SCRIPTS } from '../public/js/shared/data/quests-v2-scripts.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { checkFile } from '../tools/kanji-check.mjs';

const at = (p) => new URL(p, import.meta.url);
test('開けた 時: 3つの クエストを 歩いて 終わりまで・歩いた 数が 出る・天気は 海岸が にわか雨と 風、草の 海が 風', async () => {
  const { stdout } = await promisify(execFile)(process.execPath, ['--no-warnings', '--import', at('c15a-open-hook.mjs').href, at('c15a-quest-play.mjs').pathname], { env: { ...process.env, NODE_TEST_CONTEXT: '' }, maxBuffer: 1e7 });
  assert.ok(stdout.includes('@@ok'), stdout.slice(-2000));
});
test('閉じて いる 間: 表・人・だいほんに 出ない', () => {
  if (PART5_C15A_OPEN) return;
  assert.ok(!QV_MEET.some((q) => q.part === 5) && !Object.keys(QV_SCRIPTS).some((k) => /^qv_a1[456]_/.test(k)));
  assert.ok(!MAPS.c15a_beach.npcs.some((n) => n.id.startsWith('qv_')));
});
test('漢字の 決まり（まぜ書き・むずかしい 漢字・スペース 0件）', () => {
  for (const p of ['quests-c15a.js', 'quests-c15a-scripts.js']) { const r = checkFile(at(`../public/js/shared/data/${p}`).pathname); assert.deepEqual(r, [], p); }
});
