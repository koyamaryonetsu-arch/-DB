// 第3章の「どの 段で 切れても、もどったら 自分で 進める」の 短い 版（test/c17-cut.test.js から べつの node で。考えは test/cut-every.test.js と 同じ）
//   node --import ./test/c17c-open-hook.mjs test/c17-cut-short.mjs c17a
import assert from 'node:assert/strict';
import { sweep } from './cut-lib.mjs';
import { ACTS17 } from './cut-acts-c17.mjs';

const BAD = new Set(['stuck', 'frozen', 'far', 'error', 'state', 'objective']);
const HANDS = { c17a: ['毛布くばり', '毛布を かける'], c17b: ['ご先祖当て', '走りぬける'], c17c: ['呼ぶ hill1', '呼ぶ cave', '呼ぶ valley1', '海岸', '友達の 背中'], c17c_own: [], c17d: ['首長の 頭から'] };
// 幕の さいごの 印の 後で 長く 切れると、つぎの 幕の 始まりへ 続けて 流れない（もどって 自分で 歩いて 始める）。切らない 通しと 印・目標が 1つ ちがうのは 正しい
const NEXT = (r) => ['state', 'objective'].includes(r.kind) && /c17b_sky_event|c17c_top_event/.test(r.label);
// 毛布を かけた ロボットの 印は、人数で 数が かわる（1人 7台・2人 8台）。1人 ぬければ 1つ 少ないのが 正しい
const FEWER = (r) => r.kind === 'state' && /ない (c17a_z\d+ ?)+／よけい なし$/.test(r.text);
// 第4幕の さいごの 品を もらう 所で リーダーが 長く 切れた: もう ぜんぶ 終わって いて、もどると 家族の 冒険に 入る（さそわれた 人の 所）
const GUEST = (r) => r.act === 'c17d' && r.kind === 'state' && /ない なし／よけい なし／所/.test(r.text);
const say = (r) => `${r.act} ${r.stage} ${r.n}/${r.of} ${r.mode}${r.who} ${r.label}: ${r.kind} ${r.text}`;
const check = (r) => {
  assert.deepEqual(r.rows.filter((q) => BAD.has(q.kind) && !NEXT(q) && !FEWER(q) && !GUEST(q)).map(say), []);
  assert.deepEqual(r.rows.filter((q) => q.kind === 'reward').map(say), []);
  assert.ok(r.trials - r.missed > 0); return r.trials;
};
const act = ACTS17.find((a) => a.id === process.argv[2]), out = { ok: true, one: check(await sweep(act, { max: act.id === 'c17d' ? 9 : 3, modes: ['late', 'boot'] })) };
if (HANDS[act.id].length) out.two = check(await sweep(act, { two: true, max: 5, modes: ['late', 'gone'], only: HANDS[act.id], whos: [1] }));
console.log(JSON.stringify(out));
process.exit(0);
