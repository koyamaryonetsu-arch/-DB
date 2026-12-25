// 「どの 段で 切れても、もどったら 自分で 進める」の 短い 版（1〜2分）。全部を 切るのは node test/cut-every.mjs c15a [--two]（手で 流す）※ ネタバレ注意
//   1人 … 段ごとに しるしの 前後など 3か所 × 長く 切れた／起動し直し
//   2人 … 物を 持つ・いっしょに 遊ぶ 段（HANDS）で、もう1人が 長く 切れた／もどって こない
//   見る 物 … 進めない・もう1人が 動けない・もどった 所から 歩いて 行けない・台本の エラー・おわりの しるしが ちがう・目標の 文が 古い・ごほうびが 2回（KNOWN は 直す 前の 知って いる 物）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sweep } from './cut-lib.mjs';
import { ACTS15 } from './cut-acts-c15.mjs';

const BAD = new Set(['stuck', 'frozen', 'far', 'error', 'state', 'objective']);
const HANDS = { c15b: ['群れの 遊び', '背中の 1日 → 渡り鳥の 岩'], c15c: ['合図 2', '食べっこ', 'おりを 5つ'], c15d: ['足音の 道', '背中で 走る → 章の 終わり'] };
const KNOWN = [/^c15b 風切り/, /^c15d 船団と 卵/, /^c15d 王/]; // ごほうびが 2回に なる 所（とちゅうで 3分より 長く 切れた 時だけ）
const say = (r) => `${r.act} ${r.stage} ${r.n}/${r.of} ${r.mode}${r.who} ${r.label}: ${r.kind} ${r.text}`;
const check = (r) => {
  assert.deepEqual(r.rows.filter((q) => BAD.has(q.kind)).map(say), []);
  assert.deepEqual(r.rows.filter((q) => q.kind === 'reward' && +/(\d+)回$/.exec(q.text)?.[1] > 1).map(say).filter((t) => !KNOWN.some((k) => k.test(t))), []);
  assert.ok(r.trials - r.missed > 0);
};
for (const act of ACTS15) {
  test(`${act.id}: 1人・どの 段で 切れても 進める`, async () => check(await sweep(act, { max: 3, modes: ['late', 'boot'] })));
  if (HANDS[act.id]) test(`${act.id}: 2人・持って いる 人が 切れても 進める`, async () => check(await sweep(act, { two: true, max: 5, modes: ['late', 'gone'], only: HANDS[act.id], whos: [1] })));
}
