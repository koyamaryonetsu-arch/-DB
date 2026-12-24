// 第5部 第1章 第2幕の 攻めの クエスト a21〜a23 を 遊ぶ（幕を 開けた 形。test/c15b-a.test.js から べつの node で うごかす）
//   つかいかた: node --import ./test/c15a-open-hook.mjs test/c15b-quests-play.mjs
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { said, place, stepOn, talkTo, fixedWorld } from './c9a-play.js';
import { step, quiet, pathTo, stride, press, joinParty } from './qb-helpers.js';
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { PART5_C15B_OPEN, C15B, C15B_MAP } from '../public/js/shared/maps/c15b-flags.js';
import { QV_MEET_BY_ID, qvFlag } from '../public/js/shared/data/quests-v2.js';
import { BABY21, COURSE22, FLOWER23 } from '../public/js/shared/world/qv-scenes-c15b2.js';
import { isTall, hasBit } from '../public/js/shared/c15b-trail.js';
import { objective15b } from '../public/js/shared/data/story-c15b.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
assert.ok(PART5_C15B_OPEN);
const SEA = C15B_MAP.sea, m = MAPS[SEA], dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const LINE = [C15B.start, C15B.view, 'c15b_h1', 'c15b_h2', C15B.herd, 'c15b_h3', C15B.back, 'c15b_b9'];
const sc = (w, c, id) => w.qvScenes?.get(`${c.id}:${id}`)?.st;
const out = {}, qvAny = (c) => ['a21', 'a22', 'a23'].find((id) => c.flags[qvFlag.met(id)] || c.flags[qvFlag.on(id)]);
async function begin(seed, id, two = false) {
  const world = fixedWorld(seed), { bot, c } = await player15(world, 'ソラ', C15A.act1, ['c15a_hl', ...LINE]), bots = [bot];
  if (two) { const P2 = await player15(world, 'ハナ', C15A.act1, ['c15a_hl', ...LINE]); joinParty(world, bot, P2.bot); bots.push(P2.bot); }
  const q = QV_MEET_BY_ID[id];
  assert.ok(m.npcById[q.npc]?.bang, `${id} が「！」で 待つ`);
  await talkTo(bot, SEA, q.npc, 0, { bots: bots.slice(1) }); assert.ok(c.flags[qvFlag.on(id)], id);
  if (two) await place(bots[1], SEA, q.spot[0], q.spot[1] + 2, 'up', { bots: [bot] });
  await talkTo(bot, SEA, q.npc, 0, { bots: bots.slice(1) });
  for (let i = 0; i < 40 && !['go', 'ready'].includes(sc(world, c, id)?.ph); i++) await step(world, bots);
  assert.ok(['go', 'ready'].includes(sc(world, c, id)?.ph), `${id} が 始まる`);
  return { world, bot, c, bots, id, done: () => c.flags[qvFlag.done(id)] };
}
const walk = (world, b, to, v) => { const p = pathTo(world, b.s, Math.floor(to.x), Math.floor(to.y)); if (p) stride(world, b, p, v); };
const end = async (E) => { for (let i = 0; i < 200 && !E.done(); i++) { await step(E.world, E.bots, 2); await quiet(E.world, E.bots); } assert.ok(E.done(), `${E.id} の ごほうび`); };
// a21: 輪から 出て、ぷはーの 間に お返し（1人・2人）
for (const two of [false, true]) {
  const E = await begin(15201 + +two, 'a21', two), { world, c, bots } = E; let t = 0;
  for (; t < 8000 && !E.done(); t++) {
    const st = sc(world, c, 'a21'); if (!st || st.ph !== 'go') { await step(world, bots); await quiet(world, bots); if (st?.ph === 'end') break; continue; }
    for (const [i, b] of bots.entries()) {
      if (b.s.busy) continue;
      const hit = st.aims.find((a) => dist(a, b.s) < 2);
      if (hit) walk(world, b, { x: BABY21.x + (b.s.x > hit.x ? 4 : -4), y: BABY21.y + 4 + i }, 6.2);
      else if (st.step === 'rest' && !st.hit.has(b.s.id) && !st.soak.has(b.s.id)) { if (dist(b.s, BABY21) > 4) walk(world, b, { x: BABY21.x - 1 + i, y: BABY21.y + 3 }, 6.2); else await press(world, bots, b, 'up'); }
    }
    await step(world, bots);
  }
  assert.ok(E.done() || sc(world, c, 'a21')?.ph === 'end' || t < 8000, 'a21 が 終わる'); await end(E);
  out[`a21${two ? ' 2人' : ''}`] = Math.round(world.now() / 1000);
}
// a22: 走る 人は 1回・歩くだけの 人も 3回めまでに 勝てる
for (const [v, max] of [[6.2, 1], [4.6, 4]]) {
  const E = await begin(15210 + Math.round(v), 'a22'), { world, bot, bots, c } = E; let tries = 1, t = 0; const t0 = world.now();
  for (; t < 20000 && !E.done(); t++) {
    const st = sc(world, c, 'a22');
    if (st?.ph === 'end') break;
    if (bot.s.busy) { await quiet(world, bots); continue; }
    if (st?.ph === 'idle') { tries++; await talkTo(bot, SEA, 'qv_a22_host', 0); for (let i = 0; i < 40 && sc(world, c, 'a22')?.ph === 'idle'; i++) await step(world, bots); continue; }
    if (st?.ph === 'go') { const to = COURSE22[st.n % COURSE22.length], slow = isTall(m, Math.floor(bot.s.x), Math.floor(bot.s.y - 0.1)) && !hasBit(world.trail15.get(SEA), Math.floor(bot.s.y - 0.1) * m.w + Math.floor(bot.s.x)); walk(world, bot, to, v * (slow ? 0.8 : 1)); }
    await step(world, bots);
  }
  await end(E); assert.ok(tries <= max, `a22 ${v}: ${tries}回め`); out[`a22 ${v}`] = [Math.round((world.now() - t0) / 1000), tries];
}
for (const p of COURSE22) assert.ok(!isBlocked(m, Math.floor(p.x), Math.floor(p.y), () => false), `目じるし ${p.x},${p.y}`);
COURSE22.forEach((p, i) => { const q = COURSE22[(i + 1) % COURSE22.length]; for (let k = 0; k <= 60; k++) assert.ok(!isBlocked(m, Math.floor(p.x + (q.x - p.x) * k / 60), Math.floor(p.y + (q.y - p.y) * k / 60), () => false), `相手の 道 ${i}`); });
// 歩いて 入ると、出会いが 始まる（話しかけなくても。となりの 地図から 1マスずつ 歩く）
{
  const world = fixedWorld(15230), { bot, c } = await player15(world, 'ソラ', C15A.act1, ['c15a_hl', ...LINE]);
  c.objective = objective15b((k) => !!c.flags[k]); // 物語の 行き先が 出て いても
  await place(bot, 'c15a_grass', 39, 30); await stepOn(bot, 39, 29); assert.ok(!bot.s.qvAt);
  await place(bot, SEA, 47, 92); for (let i = 0; i < 40 && !qvAny(c); i++) { await stepOn(bot, 47, 91 - (i % 4)); await step(world, [bot]); await quiet(world, [bot]); }
  assert.ok(qvAny(c), '草の海に 入ると、出会いが 1つ 始まる'); out['歩いて入る'] = qvAny(c);
}
// a23: 歩いて 虫を 2ひきずつ 花へ
{
  const E = await begin(15220, 'a23'), { world, bot, bots, c } = E; let t = 0;
  for (; t < 12000 && !E.done(); t++) {
    const st = sc(world, c, 'a23'); if (!st || st.ph === 'end') break;
    if (bot.s.busy) { await quiet(world, bots); continue; }
    const has = st.bugs.filter((b) => b.on === bot.s.id && !b.done).length, near = (l) => l.sort((a, b) => dist(a, bot.s) - dist(b, bot.s))[0];
    const bug = near(st.bugs.filter((b) => !b.done && !b.on && !b.off)), fl = near(FLOWER23.filter((_, i) => st.f[i] < 4));
    const to = has >= 2 || !bug ? fl : bug; if (to) walk(world, bot, to, 4.2);
    await step(world, bots);
  }
  await end(E);
}
console.log(JSON.stringify(out));
