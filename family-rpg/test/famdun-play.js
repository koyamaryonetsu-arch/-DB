// 家族ダンジョンを 本物の サーバーの 世界で 通す（人の 動きの まね）。だれも 見て いない 時の 道具 ＋ テスト（family-dungeon.test.js）
import { fixedWorld, addPlayer, boost } from './c9a-play.js';
import { joinParty } from './qb-helpers.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { startFdRun, putAt } from '../public/js/shared/world/family-dungeon.js';
import { kitChar } from '../tools/gear-kits.mjs';
import { jobChar } from '../tools/sim-jobs.mjs';
import { isBlocked } from '../public/js/shared/maps/index.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { FD_ROOM } from '../public/js/shared/maps/family-dungeon.js';
import { isFdMap } from '../public/js/shared/data/family-dungeon.js';

export const FD_MAPS_ALL = Object.keys(MAPS).filter(isFdMap);
export const NAMES = ['ソラ', 'ママ', 'パパ', 'ハナ', 'リク'], JOBS = ['warrior', 'priest', 'mage', 'monk', 'performer'], SUPER = ['hero', 'high_priest', 'daikenja', 'god_hand', 'guardian'];
// i 番目の 人を その Lv の ふつうの 装備・職業に
export function dress(c, i, lv) { const K = kitChar(jobChar, lv > 60 ? SUPER[i] : JOBS[i], lv, 'shop'); for (const k of ['level', 'exp', 'job', 'jobs', 'equip', 'seeds', 'skills', 'sp']) if (K[k] !== undefined) c[k] = K[k]; fullHeal(c); }
export async function crew(seed, n, lv = 34) {
  const world = fixedWorld(seed), bots = [];
  for (let i = 0; i < n; i++) { const { bot, c } = await addPlayer(world, NAMES[i], 'c8_solitus', [], JOBS[i]); dress(c, i, lv); fullHeal(c); bot.s.repelUntil = 1e15; bots.push(bot); }
  for (const b of bots.slice(1)) await joinParty(world, bots[0], b);
  return { world, bots };
}
// パーティーに 入って いない 家族を 1人 足す
export async function extra(world, i, lv = 34) { const { bot, c } = await addPlayer(world, NAMES[i], 'c8_solitus', [], JOBS[i]); dress(c, i, lv); return bot; }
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
// 道を さがして 歩く（鬼ごっこの 庭。away … よける 相手）
export function route(world, b, tx, ty, speed, away = []) {
  const m = MAPS[b.s.map], has = world.hasFlagFn(b.s), W = m.w, sx = Math.floor(b.s.x), sy = Math.floor(b.s.y), gx = Math.floor(tx), gy = Math.floor(ty);
  if (sx === gx && sy === gy) { walk(world, b, tx, ty, speed); return; }
  const cost = new Map([[gy * W + gx, 0]]), q = [[gx, gy]], bad = (x, y) => away.some((a) => Math.hypot(a.x - x - 0.5, a.y - y - 0.5) < 2.2);
  for (const pass of [bad, () => false]) { cost.clear(); cost.set(gy * W + gx, 0); q.length = 0; q.push([gx, gy]); for (let i = 0; i < q.length && q.length < 900; i++) { const [x, y] = q[i]; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + c) * W + x + a; if (!cost.has(n) && !isBlocked(m, x + a, y + c, has) && !pass(x + a, y + c)) { cost.set(n, cost.get(y * W + x) + 1); q.push([x + a, y + c]); } } } if (cost.has(sy * W + sx)) break; }
  let best = null, bd = cost.get(sy * W + sx) ?? 1e9;
  for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = cost.get((sy + c) * W + sx + a); if (v !== undefined && v < bd) { bd = v; best = [sx + a, sy + c]; } }
  if (best) walk(world, b, best[0] + 0.5, best[1] + 0.6, speed); else walk(world, b, tx, ty, speed);
}
// 部屋ごとの 人の まね
const near = (l, s) => l.slice().sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
const ROOMS = {
  sync(world, bots, g, skill, v) { const l = g.st.sy.m.slice(); if (g.st.sy.wait > 0) return; for (const b of bots) { const m = near(l, b.s); if (!m) return; l.splice(l.indexOf(m), 1); walk(world, b, m.x, m.y, v); } },
  quiz(world, bots, g, skill, v) { const q = g.st.qz, o = q.list[q.no]?.o; if (!o) return; if (q.pickNo !== `${q.no}_${q.miss}`) { q.pickNo = `${q.no}_${q.miss}`; const l = [0, 1, 2].filter((i) => !q.off[i]); q.pickAt = world.rng.next() < 0.45 + skill * 0.5 ? o.findIndex((x) => x.ok) : l[Math.floor(world.rng.next() * l.length)]; } if (q.t < 2500 / Math.max(0.3, skill)) return; bots.forEach((b, i) => walk(world, b, FD_ROOM.quiz.x + q.x[q.pickAt] + (i % 3 - 1) * 0.9, FD_ROOM.quiz.y + 4.4 + Math.floor(i / 3), v)); },
  oni(world, bots, g, skill, v) { const o = g.st.on, G = { x: FD_ROOM.oni.x + 10.5, y: FD_ROOM.oni.y + 1.5 }, l = o.k.filter((q) => !q.got); for (const b of bots) { if (g.st.diz?.[b.s.id] > 0 || o.out[b.s.id]) continue; if (o.open) { route(world, b, G.x, G.y, v, o.l); continue; } const q = near(l, b.s) || near(o.k.filter((x) => !x.got), b.s); if (l.length) l.splice(l.indexOf(q), 1); if (q) route(world, b, q.x, q.y, v, skill > 0.5 ? o.l : []); } },
};
// 人の まね: いちばん 近い 物を みんなで 追う。ひとりずつ ちがう 角度から（skill 0 … ただ まっすぐ 追う・1 … まわりこむ）
export function hunt(world, bots, g, skill, speed) {
  const st = g.st; if (st.ph === 'play' && ROOMS[st.room]) { ROOMS[st.room](world, bots, g, skill, speed); return; }
  const list = st.ph === 'play' ? st.run.filter((r) => !r.got) : st.ph === 'chase' ? [st.boss] : [];
  if (!list.length) return;
  const c = bots.reduce((a, b) => ({ x: a.x + b.s.x / bots.length, y: a.y + b.s.y / bots.length }), { x: 0, y: 0 });
  const q = st.pick && list.includes(st.pick) ? st.pick : (st.pick = list.slice().sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]);
  bots.forEach((b, i) => {
    const d = Math.hypot(q.x - b.s.x, q.y - b.s.y), a = (g.t / 9000 + i / bots.length) * Math.PI * 2, r = q.panic > 0 || d < 1.4 ? 0 : Math.min(2.2, d) * skill;
    walk(world, b, q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, speed);
  });
}
// 通す: { ok, sec, log … 段階ごとの 秒 }
export async function playRun(seed, n, { star = 1, lv, skill = 0.8, speed = 5.2, game = 'chase', maxMin = 25, on = null, rooms = null } = {}) {
  const { world, bots } = await crew(seed, n, lv ?? [34, 92, 152][star - 1]), t0 = world.now(), run = startFdRun(world, bots.map((b) => b.s), game, star), log = [];
  if (rooms) { run.st.list = rooms; run.st.room = rooms[0]; for (const b of bots) putAt(world, b.s, b.s.map, FD_ROOM[rooms[0]], bots.indexOf(b)); }
  let last = '';
  const play = { world, bots, run, live: () => bots.filter((b) => b.s.inWorld && !b.gone && isFdMap(b.s.map)) };
  for (let k = 0; k < maxMin * 1200; k++) {
    const live = play.live(), g = live[0] && sceneOf(world, live[0]), ph = run.hall ? run.hall.ph : g?.st?.ph === 'play' ? g.st.room : g?.st?.ph;
    if (ph && ph !== last) { log.push([ph, Math.round((world.now() - t0) / 1000)]); last = ph; }
    if (on) await on(play, k, ph);
    if (run.hall) { if (ph === 'chest') break; } else if (g) hunt(world, live, g, skill, speed);
    await tick(world, bots);
  }
  return { ...play, ok: !!run.hall, sec: Math.round((world.now() - t0) / 1000), log };
}
