// 第5部 第1章: 場面の とちゅうで 切れた（3分より 長く 閉じた・サーバーが 止まった）あとも、かならず つづきへ 進める
//   どの 返事待ちで 止まっても、その 時の セーブから やり直して、さいごの しるしまで 行く
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { fixedWorld, place, stepOn } from './c9a-play.js';
import { step, quiet } from './qb-helpers.js';
import { ScriptRun } from '../public/js/shared/world/scripts.js';
import { C15B, C15B_LINE, C15B_MAP } from '../public/js/shared/maps/c15b-flags.js';
import { C15B_MARK } from '../public/js/shared/maps/c15b-names.js';
import { ROCK_POS15B } from '../public/js/shared/maps/c15b-rows.js';
import { C15C, C15C_LINE, C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15C_MARK } from '../public/js/shared/maps/c15c-names.js';
import { VIL_POS15C } from '../public/js/shared/maps/c15c-rows.js';
import { C15D, C15D_LINE, C15D_MAP } from '../public/js/shared/maps/c15d-flags.js';
import { C15D_MARK } from '../public/js/shared/maps/c15d-names.js';
import { RUN_POS15D } from '../public/js/shared/maps/c15d-rows.js';
import { C15B_HOOKS } from '../public/js/shared/data/story-c15b.js';
import { C15C_HOOKS } from '../public/js/shared/data/story-c15c.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { sigFlag } from '../public/js/shared/drum-talk.js';

const tick = () => new Promise((r) => setImmediate(r)), SIG = [1, 2, 3, 4, 5].map(sigFlag);
const at = async (bot, map, p) => { await place(bot, map, p.x, p.y + 1); await stepOn(bot, p.x, p.y); await quiet(bot.world, [bot]); };
const ON_BACK = [...C15B_LINE.slice(0, 3), C15B_MARK.first, C15B_MARK.far, C15B_MARK.near, C15B_MARK.calm, C15B_MARK.climb];
const HILL = [...C15B_LINE, ...C15C_LINE, ...C15D_LINE.slice(0, 5), C15D_MARK.up, C15D_MARK.goal];
const CASES = {
  '5つめの 合図 → 食べっこ': { flags: [...C15B_LINE, C15C.start, ...SIG.slice(0, 4)], began: SIG[4], steps: () => C15C_HOOKS.sig(5), want: [C15C.words, C15C_MARK.call],
    again: async (w, bot) => { await place(bot, C15C_MAP.village, VIL_POS15C.arrive.x, VIL_POS15C.arrive.y); for (let i = 0; i < 60 && !bot.s.char.flags[C15C_MARK.call]; i++) { await step(w, [bot], 3); await quiet(w, [bot]); } } },
  '背中の 夜 → 渡り鳥の 岩': { flags: ON_BACK, began: C15B.back, steps: () => C15B_HOOKS.sleep(false), want: [C15B_MARK.land], again: (w, bot) => at(bot, C15B_MAP.rock, ROCK_POS15B.arrive) },
  '丘の 名前 → 夜 → 章の 終わり': { flags: HILL, began: C15D.ride, steps: (x) => SCRIPTS.c15d_hill_event(x), want: [C15D.act4, C15D.clear], again: (w, bot) => at(bot, C15D_MAP.run, { x: 200, y: RUN_POS15D.hill.y }) },
};
for (const [name, K] of Object.entries(CASES)) test(`とちゅうで 切れても 進める: ${name}`, async () => {
  let cuts = 0, half = 0;
  for (let cut = 0; cut < 40; cut++) {
    const w = fixedWorld(15900), { bot, c } = await player15(w, 'ソラ', 'c15_act1', K.flags);
    const r = new ScriptRun(w, bot.s, [bot.s], K.steps({ flag: (f) => !!c.flags[f], c, world: w }), {}); r.start(); await tick();
    for (let k = 0; k < cut && r.waiting; k++) { bot.send({ t: 'ack', runId: r.id, n: r.n, choice: 0 }); await tick(); }
    if (!r.waiting) break;
    cuts++;
    const flags = Object.keys(c.flags); // ここで 止まった
    assert.equal(new Set(K.want.map((f) => flags.includes(f))).size, 1, 'いっしょに 立つ しるし');
    if (!flags.includes(K.began) || flags.includes(K.want[0])) continue;
    half++;
    const w2 = fixedWorld(15901), P = await player15(w2, 'ソラ', 'c15_act1', flags);
    await K.again(w2, P.bot);
    assert.deepEqual(K.want.filter((f) => !P.c.flags[f]), [], `${cut}回めの 返事待ちで 切れた`);
  }
  assert.ok(cuts > 1 && half >= 1, `${cuts} ${half}`);
});
