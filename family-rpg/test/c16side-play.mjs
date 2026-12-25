// 第5部 第2章の より道（第158回）を 幕を 開けた 形で 遊ぶ（node --import ./test/c16-open-hook.mjs test/c16side-play.mjs。test/c16side.test.js から べつの node で）
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { said, place, stepOn, talkTo, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty } from './qb-helpers.js';
import { C15A_LINE } from '../public/js/shared/maps/c15a-flags.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16B_LINE, C16B_MAP } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE, C16C_MAP } from '../public/js/shared/maps/c16c-flags.js';
import { QV_MEET_BY_ID, qvFlag } from '../public/js/shared/data/quests-v2.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { RACE16, RACE_MS, RACE_MAP16, RACE_BACK16, course16, makeRun16, stepRun16, yOf16, lane16 } from '../public/js/shared/c16side.js';
import { SHADOW28 } from '../public/js/shared/data/quests-c16-scripts.js';
import { ICE28 } from '../public/js/shared/world/qv-scenes-c16side.js';
import { FINDS16 } from '../public/js/shared/maps/c16side.js';
import { FIND2_KEYS } from '../public/js/shared/land-names.js';
import { BOOK2 } from '../public/js/shared/data/story-c16-finds.js';
import { itemCount } from '../public/js/shared/stats.js';
import { sceneSnap } from '../public/js/shared/world/qv-scenes.js';

const FL = [...C15A_LINE, 'c15_act2', ...C15D_LINE, 'c16_act1', ...C16B_LINE, ...C16C_LINE], RIVER = C16B_MAP.river, CAVE = C16C_MAP.cave, out = {};
const NAMES = ['ソラ', 'ハナ', 'リク', 'ユイ', 'カイ'];
async function family(seed, n, flags = FL) {
  const world = fixedWorld(seed), bots = [];
  for (let i = 0; i < n; i++) { const P = await player15(world, NAMES[i], 'c15_act2', flags); P.bot.s.repelUntil = world.now() + 1e9; if (i) joinParty(world, bots[0], P.bot); bots.push(P.bot); }
  return { world, bots, bot: bots[0], c: bots[0].s.char };
}
const st = (E, id) => E.world.qvScenes?.get(`${E.c.id}:${id}`)?.st, others = (E, b) => E.bots.filter((q) => q !== b);
async function accept(E, id) {
  const q = QV_MEET_BY_ID[id]; assert.ok(MAPS[q.map].npcById[q.npc]?.bang, `${id} が「！」で 待つ`);
  for (const b of others(E, E.bot)) await place(b, q.map, q.spot[0] + 1, q.spot[1] + 2, 'up', { bots: others(E, b) });
  await talkTo(E.bot, q.map, q.npc, 0, { bots: others(E, E.bot) }); assert.ok(E.c.flags[qvFlag.on(id)], id);
}
// 1人の 画面の かわり: skill 0 … 何も しない・1 … 水晶を おう。lag … 送るのが おくれる・stop … この 間（ms）画面が 止まる
function pad(b, { skill = 1, stop = null, silent = false } = {}) { return { b, skill, stop, silent, R: null, t0: 0, sent: '' }; }
function drive(E, p) {
  const s = p.b.s, S = st(E, 'a27r'); if (!S || s.map !== RACE_MAP16) return; const now = E.world.now();
  if (S.ph !== 'go') return; const rc = sceneSnap(E.world, s).rc; if (!p.R || p.key !== rc[3]) { p.key = rc[3]; p.R = makeRun16(s.x, rc[4]); p.t0 = now - rc[1]; p.C = course16(rc[2]); p.last = now; }
  const ms = now - p.t0; if (p.silent || (p.stop && ms > p.stop[0] && ms < p.stop[1])) return;
  let x = p.R.x; if (p.skill) { const g = p.C.gems.find((e, i) => e.d > p.R.d && !p.R.got.has(i)); if (g) x += Math.max(-1, Math.min(1, (g.x - x) / 0.28)) * p.skill * RACE16.SIDE * 0.05; }
  stepRun16(p.R, p.C, ms, x, now - p.last); p.last = now;
  s.busy || p.b.send({ t: 'move', x: +p.R.x.toFixed(3), y: +yOf16(p.R.d).toFixed(3), dir: 'up', moving: false, seq: s.posSeq });
  p.b.send({ t: 'race16', k: p.key, n: p.R.got.size, l: p.R.lost, h: p.R.hits.size, f: p.R.fin });
}
const seen16 = (E, bots = E.bots) => { const S = st(E, 'a27r'); if (S?.ph === 'ready') for (const b of bots) if (!b.s.busy && b.s.map === RACE_MAP16) b.send({ t: 'race16', k: S.key, r: 1 }); }; // 川が 見えた
async function race(E, pads, { until = () => false, max = 3000 } = {}) {
  let t = 0; for (; t < 200 && st(E, 'a27r')?.ph !== 'go'; t++) { seen16(E); await step(E.world, E.bots); } assert.equal(st(E, 'a27r')?.ph, 'go', 'スタート'); const t0 = E.world.now();
  const last = new Map(); // さいごに 出て いた 帯
  for (t = 0; t < max && st(E, 'a27r')?.ph === 'go' && !until(E); t++) { for (const p of pads) drive(E, p); for (const b of E.bots) { const h = b.s.map === RACE_MAP16 && sceneSnap(E.world, b.s)?.h?.t; if (h) last.set(b, h); } await step(E.world, E.bots); }
  const list = st(E, 'a27r')?.list; if (list) for (const b of E.bots) { const e = list.find((q) => q.id === b.s.id), t = last.get(b); if (e?.fin && t) assert.ok(t.includes(`今、${e.place}番`), `帯「${t}」と 結果 ${e.place}番 が 同じ`); }
  return { ms: E.world.now() - t0, list };
}
const home = async (E) => { for (let i = 0; i < 40; i++) { await step(E.world, E.bots, 3); await quiet(E.world, E.bots); if (E.bots.every((b) => b.s.map !== RACE_MAP16)) return; } assert.fail('大会から 帰れない'); };

// ───── a27: 1人・2人・5人（何も しない 人も 着く） ─────
for (const [n, skills] of [[1, [1]], [1, [0]], [2, [1, 0]], [5, [1, 0.5, 0, 1, 0.3]]]) {
  const E = await family(15800 + n + skills[0], n); await accept(E, 'a27'); const gold = E.c.gold;
  await talkTo(E.bot, RIVER, 'qv_a27_host', 0, { bots: others(E, E.bot) }); assert.ok(E.bots.every((b) => b.s.map === RACE_MAP16), 'みんな 川へ');
  const r = await race(E, E.bots.map((b, i) => pad(b, { skill: skills[i] }))), me = r.list.filter((e) => e.human);
  assert.ok(r.ms >= RACE_MS && r.ms < RACE_MS + RACE16.LOST + 3000, `${r.ms}ms`); assert.equal(me.length, n); assert.equal(r.list.length, Math.max(4, n + 1), 'カメの 選手'); assert.ok(me.every((e) => e.fin), '全員 着く');
  await home(E); assert.ok(E.c.flags[qvFlag.done('a27')]); assert.ok(E.c.gold > gold); assert.ok(E.bots.every((b) => b.s.map === RIVER && !isBlocked(MAPS[RIVER], Math.floor(b.s.x), Math.floor(b.s.y), () => true))); assert.ok(!said(E.bot, '負け'));
  out[`a27 ${n}人 ${skills}`] = r.list.map((e) => `${e.name}${e.n}+${e.bonus}/${e.lost}=${e.place}`).join(' ');
  if (n === 1 && skills[0] === 1) { // もう一度・やめる・ごほうびは 1回だけ
    const g2 = E.c.gold; await talkTo(E.bot, RIVER, 'qv_a27_host', 0); assert.equal(E.bot.s.map, RACE_MAP16); await race(E, [pad(E.bot)]); await home(E); assert.equal(E.c.gold, g2); assert.equal(E.bot.s.qvAgain, null);
    await talkTo(E.bot, RIVER, 'qv_a27_host', 0); await race(E, [pad(E.bot)], { until: () => E.bot.s.y < 200 }); E.bot.choice = 1; E.bot.send({ t: 'interact', kind: 'tile', x: 12, y: 190 }); await quiet(E.world, E.bots); E.bot.choice = 0; assert.equal(E.bot.s.map, RIVER, 'やめて 帰る'); await step(E.world, E.bots, 60); assert.ok(!st(E, 'a27r'));
  }
}
// 回線・機械の ちがい: 6秒 止まった 人・何も 送らない 人（切れた）が いても、時間で 終わる。止まった 人も 同じ 時間に 着く
{
  const E = await family(15820, 3); await accept(E, 'a27'); await talkTo(E.bot, RIVER, 'qv_a27_host', 0, { bots: others(E, E.bot) });
  const P = [pad(E.bot), pad(E.bots[1], { stop: [9000, 15000] }), pad(E.bots[2], { silent: true })], r = await race(E, P);
  assert.ok(P[1].R.fin && P[1].R.lost <= RACE16.LOST, '止まっても 着く'); assert.ok(r.ms <= RACE_MS + RACE16.LOST + 2700, `待つのは ここまで ${r.ms}`); await home(E); assert.ok(E.c.flags[qvFlag.done('a27')]);
  out['止まる・切れる'] = r.list.map((e) => `${e.name}${e.n}/${e.lost}`).join(' ');
}
// 読みこみの 遅い 人が いる 間は 始まらない・ずっと 止まって いても 12秒で 始まる
{
  const E = await family(15822, 2); await accept(E, 'a27'); await talkTo(E.bot, RIVER, 'qv_a27_host', 0, { bots: others(E, E.bot) }); const slow = E.bots[1].s, t0 = E.world.now(); slow.busy = true;
  while (E.world.now() - t0 < 9000) { seen16(E, [E.bot]); await step(E.world, E.bots); } assert.equal(st(E, 'a27r').ph, 'ready', '待つ'); while (E.world.now() - t0 < 17000) await step(E.world, E.bots); assert.equal(st(E, 'a27r').ph, 'go', '待つのは 12秒まで');
  slow.busy = false; const P = [pad(E.bot), pad(E.bots[1])], r = await race(E, P); assert.ok(r.list.filter((e) => e.human).length === 2 && P[1].R.fin, 'あとから でも 走れる'); await home(E);
}
// 遊びの 外で 川に いても（つなぎ直し など）、歩いて 帰れる
{
  const E = await family(15821, 1), m = MAPS[RACE_MAP16]; const seen = new Set(), q = [[12, 150]];
  while (q.length) { const [x, y] = q.pop(), k = y * m.w + x; if (seen.has(k) || x < 0 || y < 0 || x >= m.w || y >= m.h || isBlocked(m, x, y, () => false)) continue; seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  assert.ok(m.warps.length === 8 && m.warps.every((w) => seen.has(w.y * m.w + w.x)), '南と 北の 出口'); await place(E.bot, RACE_MAP16, 12, 2); await stepOn(E.bot, 12, 0); assert.equal(E.bot.s.map, RIVER);
  for (let d = 0; d <= RACE16.LEN; d += 0.25) { const [a, b] = lane16(d), y = yOf16(d); for (const x of [a, (a + b) / 2, b]) assert.ok(!isBlocked(m, Math.floor(x), Math.floor(y), () => false) && m.tiles[Math.floor(y) * m.w + Math.floor(x)] === m.tiles[150 * m.w + 12], `川の 中 ${d}`); }
}
// ───── a28: 1人（ぜんぶ まちがえてから）・2人（1まいずつ）・とちゅうで 切れる ─────
const touch = async (E, b, pick) => { await place(b, CAVE, Math.floor(ICE28.x) + (b === E.bot ? 0 : 1), 44, 'up', { bots: others(E, b) }); await step(E.world, E.bots, 3); const S = st(E, 'a28'), list = S.opts.filter((o) => !S.no.has(o)), q = SHADOW28[S.i]; b.choice = list.findIndex((o) => (pick ? o === q.a : o !== q.a)); b.send({ t: 'interact', kind: 'tile', x: 43, y: 43 }); await quiet(E.world, E.bots); b.choice = 0; await step(E.world, E.bots, 24); };
for (const n of [1, 2]) {
  const E = await family(15830 + n, n); await accept(E, 'a28'); const seen = [];
  for (let i = 0; i < 5; i++) {
    const S0 = st(E, 'a28').i; seen.push(S0); const b = E.bots[i % n];
    if (n === 1) { await touch(E, b, false); assert.equal(st(E, 'a28').no.size, 1); await touch(E, b, false); assert.equal(st(E, 'a28').no.size, 2, 'ヒントが ふえる'); assert.equal(st(E, 'a28').i, S0, 'まちがえても つづく'); }
    await touch(E, b, true);
    if (i === 2) { await place(E.bot, CAVE, 10, 50); for (const o of E.bots.slice(1)) await place(o, CAVE, 11, 50); await step(E.world, E.bots, 60); assert.ok(!st(E, 'a28'), 'はなれると 終わる'); await place(E.bot, CAVE, 40, 45); await step(E.world, E.bots, 5); assert.equal(st(E, 'a28').done.size, 3, '当てた 分は のこる'); }
  }
  for (let i = 0; i < 30 && !E.c.flags[qvFlag.done('a28')]; i++) { await step(E.world, E.bots, 3); await quiet(E.world, E.bots); }
  assert.ok(E.c.flags[qvFlag.done('a28')]); assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4]); assert.ok(!E.c.quests?.qa28b); out[`a28 ${n}人`] = seen.join('');
}
// ───── 発見帳のつづき ─────
{
  const E = await family(15840, 2), { world, bot, c } = E; world.data.names = { ...(world.data.names || {}), beach: { n: 'はま', by: 'ソラ', t: 1, ch: 0 } }; let got = 0;
  for (const [map, k, x, y] of FINDS16) {
    const m = MAPS[map]; if (!m) { world.data.names[`e_${k}`] = { n: 'ためし', by: 'ソラ', t: 1, ch: 0 }; got++; continue; }
    assert.ok(!isBlocked(m, x, y, () => true) && !m.warpAt.has(y * m.w + x), `${k} の 所`); const nm = m.npcById[`c16_f_${k}`]; assert.ok(nm && !nm.solid, k);
    await talkTo(bot, map, `c16_f_${k}`, 0); got++; const e = world.data.names[`e_${k}`]; assert.ok(e?.n && e.by === 'ソラ', `${k} の 名前`);
  }
  assert.equal(got, 10); assert.ok(FIND2_KEYS.every((k) => world.data.names[k])); assert.equal(world.data.names.beach.n, 'はま');
  const g0 = c.gold, s0 = itemCount(c, 'qv_job_seed'); await talkTo(bot, 'c15a_beach', 'c15a_chizu', 0); assert.ok(Object.values(BOOK2).every((f) => c.flags[f]), '3・6・10の ごほうび'); assert.ok(c.gold >= g0 + 85000); assert.ok(itemCount(c, 'qv_job_seed') >= s0 + 7);
  const g1 = c.gold; await talkTo(bot, 'c15a_beach', 'c15a_chizu', 0); assert.equal(c.gold, g1, '1回だけ');
}
console.log('@@' + JSON.stringify(out)); process.exit(0);
