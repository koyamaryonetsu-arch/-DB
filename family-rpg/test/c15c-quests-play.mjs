// 第5部 第1章 第3幕の クエスト a24〜a26 を 遊ぶ（幕を 開けた 形。test/c15c-a.test.js から べつの node で うごかす）
//   つかいかた: node --import ./test/c15a-open-hook.mjs test/c15c-quests-play.mjs
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, stepOn, talkTo, fixedWorld } from './c9a-play.js';
import { step, quiet, pathTo, stride, joinParty } from './qb-helpers.js';
import { C15C, C15C_LINE, C15C_MAP, PART5_C15C_OPEN } from '../public/js/shared/maps/c15c-flags.js';
import { VIL_POS15C as P } from '../public/js/shared/maps/c15c-rows.js';
import { QV_MEET_BY_ID, qvFlag } from '../public/js/shared/data/quests-v2.js';
import { SONGS, HIDE25, ORDER26 } from '../public/js/shared/world/qv-scenes-c15c4.js';
import { objective15c } from '../public/js/shared/data/story-c15c.js';
import { MAPS } from '../public/js/shared/maps/index.js';

assert.ok(PART5_C15C_OPEN);
const VIL = C15C_MAP.village, m = MAPS[VIL], dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), UP = 22.5;
const LINE = [...C15C_LINE.slice(0, 3), 'c15c_w9', ...[1, 2, 3, 4, 5].map((n) => `c15c_sig${n}`)];
const sc = (w, c, id) => w.qvScenes?.get(`${c.id}:${id}`)?.st, press = (b) => b.send({ t: 'interact', kind: 'tile', x: b.s.x, y: b.s.y });
async function begin(seed, id, two = false) {
  const world = fixedWorld(seed), { bot, c } = await player15(world, 'ソラ', 'c15_act2', LINE), bots = [bot]; c.job = 'salaryman';
  if (two) { const P2 = await player15(world, 'ハナ', 'c15_act2', LINE); joinParty(world, bot, P2.bot); bots.push(P2.bot); }
  const q = QV_MEET_BY_ID[id]; assert.ok(m.npcById[q.npc]?.bang, `${id} が「！」で 待つ`);
  await talkTo(bot, VIL, q.npc, 0, { bots: bots.slice(1) }); assert.ok(c.flags[qvFlag.on(id)], id);
  if (two) await place(bots[1], VIL, q.spot[0] + 1, q.spot[1] + 2, 'up', { bots: [bot] });
  await talkTo(bot, VIL, q.npc, 0, { bots: bots.slice(1) });
  for (let i = 0; i < 40 && [undefined, 'idle'].includes(sc(world, c, id)?.ph); i++) await step(world, bots);
  assert.ok(!['idle', undefined].includes(sc(world, c, id)?.ph), `${id} が 始まる`);
  return { world, c, bots, id, t0: world.now(), done: () => c.flags[qvFlag.done(id)] };
}
// はしごも つかって 歩く
const route = new WeakMap();
function go(world, b, to) {
  const s = b.s, T = (s.y < UP) === (to.y < UP) ? to : P.ladders.map((l) => (s.y < UP ? l.up : l.low)).map((p) => ({ x: p.x + 0.5, y: p.y + 0.5, ladder: true })).sort((p, q) => dist(p, s) - dist(q, s))[0];
  if (T.ladder && dist(T, s) < 1.3) { const l = P.ladders.find((q) => dist({ x: (s.y < UP ? q.up : q.low).x + 0.5, y: (s.y < UP ? q.up : q.low).y + 0.5 }, s) < 1.5); const up = s.y >= UP, e = up ? { x: l.up.x + 0.5, y: l.up.y - 0.5 } : { x: l.low.x + 0.5, y: l.low.y + 1.5 }; world.placeSession(s, VIL, e.x, e.y, 'down', true); route.delete(b); return; }
  const tx = Math.floor(T.x), ty = Math.floor(T.y) + (T.ladder ? (s.y < UP ? -1 : 1) : 0), key = `${tx},${ty}`; let r = route.get(b);
  if (!r || r.key !== key || !r.p.length) route.set(b, r = { key, p: pathTo(world, s, tx, ty) || [] });
  stride(world, b, r.p, 4.6);
}
const finish = async (E) => { for (let i = 0; i < 200 && !E.done(); i++) { await step(E.world, E.bots, 2); await quiet(E.world, E.bots); } assert.ok(E.done(), `${E.id} の ごほうび`); };
const out = {};
// 歩いて 入ると、出会いが 始まる（話しかけなくても）
{
  const world = fixedWorld(15431), { bot, c } = await player15(world, 'ソラ', 'c15_act2', LINE), any = () => ['a24', 'a25', 'a26'].find((id) => c.flags[qvFlag.met(id)] || c.flags[qvFlag.on(id)]);
  c.objective = objective15c((k) => !!c.flags[k]); // 物語の 行き先が 出て いても
  await place(bot, C15C_MAP.jungle, 6, 50, 'left'); await stepOn(bot, 5, 50); assert.ok(!bot.s.qvAt);
  await place(bot, VIL, 44, 39, 'left'); for (let i = 0; i < 40 && !any(); i++) { await stepOn(bot, 43 - (i % 4), 39); await step(world, [bot]); await quiet(world, [bot]); }
  assert.ok(any(), '太鼓の村に 入ると、出会いが 1つ 始まる'); out['歩いて入る'] = any();
}
for (const [name, two, how] of [['1人', false, 'beat'], ['2人', true, 'beat'], ['でたらめ', false, 'one']]) {
  const E = await begin(15401, 'a24', two), { world, c, bots } = E; for (const b of bots) await place(b, VIL, 25, 42, 'up', { bots: bots.filter((q) => q !== b) });
  const F = SONGS.flatMap((s) => s.l); let t = 0;
  for (; t < 6000; t++) {
    const st = sc(world, c, 'a24'); if (!st || st.ph === 'end') break;
    if (st.ph === 'back') for (const b of bots) if (!st.done.has(b.s.id)) { if (how === 'one') { if (t % 30 === 0) press(b); continue; } const beat = F[st.n], n = (st.tap.get(b.s.id) || []).length, seq = [...beat].flatMap((ch, i) => (ch === 'd' ? [i * 8, i * 8 + 3] : [i * 8])); b.tk = n ? b.tk + 1 : 0; if (b.tk >= seq[n]) press(b); }
    await step(world, bots);
  }
  await finish(E); out[`a24 ${name}`] = Math.round((world.now() - E.t0) / 1000);
}
for (const two of [false, true]) {
  const E = await begin(15411, 'a25', two), { world, c, bots } = E;
  for (let t = 0; t < 9000; t++) {
    const st = sc(world, c, 'a25'); if (!st || st.ph === 'end') break;
    for (const [i, b] of bots.entries()) { const L = HIDE25.map((q, j) => ({ ...q, j })).filter((q) => !st.by[q.j]).sort((p, q) => (dist(p, b.s) + ((p.y < UP) !== (b.s.y < UP) ? 40 : 0)) - (dist(q, b.s) + ((q.y < UP) !== (b.s.y < UP) ? 40 : 0))), q = L[Math.min(i, L.length - 1)] || { x: 14.5, y: 42.5 }; if (q.j !== undefined && dist(q, b.s) < 1.3) press(b); else go(world, b, q); }
    await step(world, bots);
  }
  await finish(E); out[`a25 ${two ? 2 : 1}人`] = Math.round((world.now() - E.t0) / 1000);
}
for (const two of [false, true]) {
  const E = await begin(15421, 'a26', two), { world, c, bots } = E; let cold = 0;
  for (let t = 0; t < 12000; t++) {
    const st = sc(world, c, 'a26'); if (!st || st.ph === 'end') break; cold = st.cold;
    const all = [...st.bag.values()].flat().length + st.done.filter(Boolean).length;
    for (const b of bots) { const bag = st.bag.get(b.s.id) || [], pot = { x: P.pot.x + 0.5, y: P.pot.y + 1.5 }; if ((bag.length < 2 && all < 6 && (dist(b.s, pot) < 3 || !bag.length)) || bag.some((q) => !q.t)) { if (dist(b.s, pot) < 1.2) { if (t % 6 === 0) press(b); } else go(world, b, pot); continue; } const o = bag.map((q) => ORDER26[q.i]).sort((p, q) => dist(p, b.s) - dist(q, b.s))[0]; if (!o) continue; if (dist(o, b.s) < 1.9) { if (t % 6 === 0) press(b); } else go(world, b, { x: o.x + 1, y: o.y }); }
    await step(world, bots);
  }
  await finish(E); out[`a26 ${two ? 2 : 1}人（冷めた ${cold}）`] = Math.round((world.now() - E.t0) / 1000);
}
console.log(JSON.stringify(out)); process.exit(0);
