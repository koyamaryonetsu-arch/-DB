// 家族ダンジョンを 本物の サーバーの 世界で 通す（人の 動きの まね）。だれも 見て いない 時の 道具 ＋ テスト（family-dungeon.test.js）
import { fixedWorld, addPlayer, boost } from './c9a-play.js';
import { joinParty } from './qb-helpers.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { startFdRun, fdInside, FD_GAMES } from '../public/js/shared/world/family-dungeon.js';
import { wearKit } from '../tools/gear-kits.mjs';
import { isBlocked } from '../public/js/shared/maps/index.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { isFdMap } from '../public/js/shared/data/family-dungeon.js';

export const NAMES = ['ソラ', 'ママ', 'パパ', 'ハナ', 'リク'], JOBS = ['warrior', 'priest', 'mage', 'monk', 'performer'];
export async function crew(seed, n, lv = 34) {
  const world = fixedWorld(seed), bots = [];
  for (let i = 0; i < n; i++) { const { bot, c } = await addPlayer(world, NAMES[i], 'c8_solitus', [], JOBS[i]); boost(c, lv); if (lv > 60) wearKit(c, 'star', Math.min(lv, 150)); fullHeal(c); bot.s.repelUntil = 1e15; bots.push(bot); }
  for (const b of bots.slice(1)) await joinParty(world, bots[0], b);
  return { world, bots };
}
export const sceneOf = (world, b) => [...(world.qvScenes?.values() || [])].find((g) => g.map === b.s.map && g.people?.includes(b.s));
export async function tick(world, bots, n = 1) {
  for (let i = 0; i < n; i++) {
    for (const c of world.battles.values()) for (const a of c.battle.allies) if (a.kind === 'player' && !a.auto) { a.auto = true; a.tactics = 'balanced'; }
    for (const b of bots) b.flushQueue();
    world.tick(50);
    if (i % 40 === 0) await new Promise((r) => setImmediate(r));
  }
  await new Promise((r) => setImmediate(r));
  for (const b of bots) b.flushQueue();
}
// 1歩（speed マス/秒）: 目あてへ まっすぐ。ぶつかったら 横へ すべる
export function walk(world, b, tx, ty, speed = 4.6) {
  const s = b.s; if (s.busy || s.battleId) return;
  const m = MAPS[s.map], has = world.hasFlagFn(s), d = Math.hypot(tx - s.x, ty - s.y), v = Math.min(d, speed * 0.05);
  if (d < 0.05) return;
  const ok = (x, y) => !isBlocked(m, Math.floor(x - 0.3), Math.floor(y), has) && !isBlocked(m, Math.floor(x + 0.3), Math.floor(y), has) && !isBlocked(m, Math.floor(x), Math.floor(y + 0.2), has);
  const a0 = Math.atan2(ty - s.y, tx - s.x);
  for (const k of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2.1, -2.1]) { const a = a0 + k, x = s.x + Math.cos(a) * v, y = s.y + Math.sin(a) * v; if (ok(x, y)) { b.send({ t: 'move', x, y, dir: Math.abs(Math.cos(a)) > 0.7 ? (Math.cos(a) > 0 ? 'right' : 'left') : Math.sin(a) > 0 ? 'down' : 'up', moving: true, seq: s.posSeq }); return; } }
}
// 人の まね: いちばん 近い 物を みんなで 追う。ひとりずつ ちがう 角度から（skill 0 … ただ まっすぐ 追う・1 … まわりこむ）
export function hunt(world, bots, g, skill, speed) {
  const st = g.st, list = st.ph === 'play' ? st.run.filter((r) => !r.got) : st.ph === 'chase' ? [st.boss] : [];
  if (!list.length) return;
  const c = bots.reduce((a, b) => ({ x: a.x + b.s.x / bots.length, y: a.y + b.s.y / bots.length }), { x: 0, y: 0 });
  const q = st.pick && list.includes(st.pick) ? st.pick : (st.pick = list.slice().sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]);
  bots.forEach((b, i) => {
    const d = Math.hypot(q.x - b.s.x, q.y - b.s.y), a = (g.t / 9000 + i / bots.length) * Math.PI * 2, r = q.panic > 0 || d < 1.4 ? 0 : Math.min(2.2, d) * skill;
    walk(world, b, q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, speed);
  });
}
// 通す: { ok, sec, log … 段階ごとの 秒 }
export async function playRun(seed, n, { star = 1, lv, skill = 0.8, speed = 5.2, game = 'chase', maxMin = 25, on = null } = {}) {
  const { world, bots } = await crew(seed, n, lv ?? [34, 92, 152][star - 1]), t0 = world.now(), run = startFdRun(world, bots.map((b) => b.s), game, star), log = [];
  let last = '';
  const play = { world, bots, run, live: () => bots.filter((b) => b.s.inWorld && !b.gone && isFdMap(b.s.map)) };
  for (let k = 0; k < maxMin * 1200; k++) {
    const live = play.live(), g = live[0] && sceneOf(world, live[0]), ph = run.hall ? run.hall.ph : g?.st?.ph;
    if (ph && ph !== last) { log.push([ph, Math.round((world.now() - t0) / 1000)]); last = ph; }
    if (on) await on(play, k, ph);
    if (run.hall) { if (ph === 'chest') break; } else if (g) hunt(world, live, g, skill, speed);
    await tick(world, bots);
  }
  return { ...play, ok: !!run.hall, sec: Math.round((world.now() - t0) / 1000), log };
}
void fdInside; void FD_GAMES;
