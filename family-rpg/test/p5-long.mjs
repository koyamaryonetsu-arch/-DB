// 第5部を つないで 通す: 第1章の 終わりの 丘 → 第2章 → 第3章の 終わりまで、1つの 冒険を そのまま つづける（取りこみ p5-int3。全部の 旗を 開けた 形。p5-long.test.js から）
//   node --import ./test/c17d-open-hook.mjs test/p5-long.mjs long1|long2 [restart]
//   long1 … 1人・long2 … 2人（第2章の 2つの 山は 分かれて、そのあと いっしょ）/ restart … 幕の かわり目ごとに サーバーを 止めて、セーブから 入り直す
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { fixedWorld } from './c9a-play.js';
import { quiet, joinParty } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { objectiveFromFlags, repairObjective } from '../public/js/shared/data/progress.js';
import { questMarks } from '../public/js/shared/data/quest-targets.js';
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { C15B_LINE } from '../public/js/shared/maps/c15b-flags.js';
import { C15C_LINE } from '../public/js/shared/maps/c15c-flags.js';
import { C15D, C15D_LINE, C15D_MAP } from '../public/js/shared/maps/c15d-flags.js';
import { C15D_MARK, C15D_MISSED } from '../public/js/shared/maps/c15d-names.js';
import { RUN_POS15D as R } from '../public/js/shared/maps/c15d-rows.js';
import { C15D_HOOKS } from '../public/js/shared/data/story-c15d.js';
import { ScriptRun } from '../public/js/shared/world/scripts.js';
import * as A from './c16a-play.mjs';
import * as BC from './c16bc-play.mjs';
import * as D from './c16d-play.mjs';
import * as E from './c17a-play.mjs';
import * as F from './c17b-play.mjs';
import * as G from './c17c-play.mjs';
import * as H from './c17d-play.mjs';

const mode = process.argv[2], restart = process.argv[3] === 'restart', names = mode === 'long2' ? ['ソラ', 'ママ'] : ['ソラ'];
const RIDDEN = [...C15B_LINE, ...C15C_LINE, ...C15D_LINE.slice(0, C15D_LINE.indexOf(C15D.king) + 1), ...Object.values(C15D_MARK).filter((f) => typeof f === 'string' && f !== C15D_MARK.goal)];
let world = fixedWorld(17700), bots = [], runs = 0;
for (const n of names) bots.push((await player15(world, n, C15A.act1, RIDDEN)).bot);
const join = async () => { for (const b of bots.slice(1)) await joinParty(world, bots[0], b); for (const b of bots) b.s.repelUntil = 1e15; };
await join();
const cards = (b) => ['star_shard', 'silver_shard', 'land_shard'].map((id) => (b.s.char.items || []).filter((e) => e.id === id).reduce((n, e) => n + (e.n || 1), 0) + (b.s.char.bag?.[id] || 0));
const log = [];
// 幕の かわり目: だれも 止まって いない・目標は しるしと 同じ・直す 物が ない・入り直しても 何も かわらない
async function seam(name) {
  assert.ok(await quiet(world, bots), `${name}: 静かに なる`); assert.equal(world.runs.size, 0, name); const c = bots[0].s.char;
  assert.equal(c.objective, objectiveFromFlags(c), `${name}: 目標`); assert.ok(!repairObjective(c), `${name}: 直す 物が ない`); assert.ok(!c.flags[C15D_MISSED], name);
  const marks = questMarks(c, bots[0].s.map, c.objective, [], bots[0].s).filter((m) => m.kind === 'main').length;
  log.push([name, bots[0].s.map, c.objective, marks, ...bots.map(cards)]);
  if (!restart) return;
  const keep = (b) => ({ f: Object.keys(b.s.char.flags).sort(), o: b.s.char.objective, g: b.s.char.gold, n: cards(b), m: b.s.map }), was = bots.map(keep), ids = bots.map((b) => b.s.char.id);
  world.saveNow?.(); const data = JSON.parse(JSON.stringify(world.data)); world = fixedWorld(17701 + ++runs, { data }); const old = bots; bots = [];
  for (const [i, b] of old.entries()) { const n = new Bot(world, b.name); n.landText = b.landText; await n.login(); n.send({ t: 'play', id: ids[i] }); bots.push(n); }
  assert.ok(await quiet(world, bots), `${name}: 入り直して 静かに なる`);
  for (const [i, b] of bots.entries()) { // へった 物は ない・ふえた しるしは 出す
    const a = was[i], z = keep(b), d = { lost: a.f.filter((f) => !z.f.includes(f)), more: z.f.filter((f) => !a.f.includes(f)), ...Object.fromEntries(['o', 'g', 'm'].filter((k) => a[k] !== z[k]).map((k) => [k, [a[k], z[k]]])), ...(a.n.join() === z.n.join() ? {} : { n: [a.n, z.n] }) };
    if (runs === 1) { d.more = d.more.filter((f) => !['monster_bond', 'tm_spread'].includes(f)); if (i) delete d.o; } // 点検用の 人は、はじめて 入り直した 時に 今の 形へ 追いつく
    if (i) delete d.m; // 手伝いの 家族は、入り直すと 自分の 冒険の 所へ（前からの 決まり）
    assert.deepEqual(d, { lost: [], more: [] }, `${name} ${b.name}: 入り直しても 同じ`);
  }
  await join();
}
// 第1章の 終わり: 朝の 草の 海を 走って、丘 → 夜 → 完
for (const [i, b] of bots.entries()) world.placeSession(b.s, C15D_MAP.run, R.hill.x - i, R.hill.y + 0.5, 'right', true);
{ const run = new ScriptRun(world, bots[0].s, bots.map((b) => b.s), C15D_HOOKS.rideEnd(), { owner: bots[0].s }); run.start(); assert.ok(await quiet(world, bots)); assert.ok(bots[0].s.char.flags[C15D.clear], '第1章 完'); }
await seam('第1章 完');
await A.whole(bots); await seam('第2章 第1幕');
if (bots.length === 1) { await BC.fireTop(bots); await BC.fireRest(bots); await seam('第2章 第2幕'); await BC.iceTop(bots); await BC.iceRest(bots); await seam('第2章 第3幕'); await D.whole(bots, []); } else {
  await BC.fireTop(bots); await BC.fireRest(bots); await seam('第2章 第2幕'); await BC.iceTop(bots); await BC.iceRest(bots); await seam('第2章 第3幕'); await D.whole([bots[0]], [bots[1]], { walker: 1 });
}
await seam('第2章 第4幕');
await E.whole(bots, {}); await seam('第3章 第1幕');
await F.whole(bots, 0); await seam('第3章 第2幕');
await G.whole(bots, ['beach', 'river', 'hill1', 'cave'], [['残りは', 0]]); await seam('第3章 第3幕');
for (const b of bots) b.landText = 'はじまりの大地'; await H.whole(bots); await seam('第3章 第4幕');
for (const b of bots.slice(1)) assert.ok(!b.s.char.flags.c16_act1 && !b.s.char.flags.c17d_morning, '家族の しるしは、その人の 冒険の まま');
console.log(JSON.stringify({ ok: true, runs, land: world.data.names.land.n, log }));
