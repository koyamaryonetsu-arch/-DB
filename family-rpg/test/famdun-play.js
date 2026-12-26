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
import { isFdMap, isFdRunMap } from '../public/js/shared/data/family-dungeon.js';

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
// ★4「夜の遊園地」の 人の まね（skill 0.5 … ふつう・0.9 … 上手。気づくのが おそい・持ち場が 甘い ほど ふつう）
const D2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), late = (world, m, key, skill) => { if (m.lateKey !== key) { m.lateKey = key; m.lateAt = world.now() + (0.3 + world.rng.next() * 0.9 * (1.35 - skill) + (world.rng.next() < 0.16 * (1 - skill) ? 0.9 : 0)) * 1000; } return world.now() < m.lateAt; };
const flee = (world, b, foe, v) => { const R = FD_ROOM.yoru, l = [2, 8, 15, 21].flatMap((x) => [2, 7, 12, 17].map((y) => ({ x: R.x + x, y: R.y + y }))).filter((q) => D2(q, b.s) > 2), q = l.sort((a, c) => (D2(c, foe) - D2(c, b.s) * 0.9) - (D2(a, foe) - D2(a, b.s) * 0.9))[0]; route(world, b, q.x, q.y, v, [foe]); };
Object.assign(ROOMS, {
  yoru(world, bots, g, skill, v) {
    const o = g.st.yo, G = { x: FD_ROOM.yoru.x + 11.5, y: FD_ROOM.yoru.y + 1.6 }, H = bots.find((b) => b.s.id === o.who), left = o.k.filter((q) => !q.got);
    for (const b of bots) {
      if (g.st.diz?.[b.s.id] > 0 || o.out[b.s.id]) continue;
      const foe = o.l.find((m) => (m.st === 'run' || m.st === 'see') && m.who === b.s.id), seen = o.l.filter((m) => D2(m, H?.s || b.s) < 4.6 && skill > 0.6);
      if (foe && !late(world, b, `${foe.id}${o.hit}${Math.round(foe.t / 7000)}`, skill)) { const pal = H === b && skill > 0.6 && near(bots.filter((x) => x !== b && !o.out[x.s.id] && D2(x.s, foe) > 1.5).map((x) => x.s), b.s); if (pal && D2(pal, b.s) < 6) route(world, b, pal.x, pal.y, v); else flee(world, b, foe, v); continue; }
      if (o.open) { route(world, b, G.x, G.y, v, seen); continue; }
      const q = near(left, b.s);
      if (H === b || !H) { if (q) route(world, b, q.x, q.y, v, seen); } else if (skill > 0.6 && bots.length > 2 && bots.indexOf(b) % 2 && q) { if (D2(q, b.s) > 0.4) route(world, b, q.x, q.y, v, seen); } else if (D2(H.s, b.s) > 2.2) route(world, b, H.s.x, H.s.y, v); else { const k = left.find((x) => D2(x, b.s) < 3); if (k) walk(world, b, k.x, k.y, v); }
    }
  },
  tomare(world, bots, g, skill, v) {
    const o = g.st.tm; if (o.done > 0) return;
    if (o.ph !== b0(o)) o.turnNo = (o.turnNo || 0) + 1;
    bots.forEach((b, i) => { if (g.st.diz?.[b.s.id] > 0) return; if (o.ph !== 'b' && !late(world, b, `t${o.turnNo}`, skill)) return; if (o.ph === 'b' && late(world, b, `b${o.turnNo}`, skill)) return; walk(world, b, o.x + (i - (bots.length - 1) / 2) * 0.8, o.y + 1.15, v); });
  },
});
const b0 = (o) => { const p = o.was; o.was = o.ph; return o.ph === 't' && p !== 't' ? '' : o.ph === 'b' && p !== 'b' ? '' : o.ph; };
function kuro(world, bots, g, skill, v) {
  const o = g.st.ku, R = FD_ROOM.kuro, C = { x: R.x + 9.5, y: R.y + 8.5 }, to = bots.find((b) => b.s.id === o.who), no = `${o.hit}_${o.miss}_${o.who}_${o.ph}`;
  bots.forEach((b, i) => {
    if (g.st.diz?.[b.s.id] > 0 || late(world, b, no, skill)) return;
    const a = i / bots.length * 6.28, away = skill > 0.6 ? 1.3 : 2.4;
    if (o.ph === 'tired') return walk(world, b, o.x, o.y, v);
    if (o.ph === 'rush' && bots.length < 2) { const l = Array.from({ length: 16 }, (_, k) => k / 16 * 6.283).map((q) => { const x = b.s.x + Math.cos(q) * 3, y = b.s.y + Math.sin(q) * 3, out = Math.max(0, R.x + 2 - x, x - R.x - R.w + 2, R.y + 3 - y, y - R.y - R.h + 2); return { x, y, sc: Math.min(...[0.33, 0.66, 1].map((f) => Math.hypot(b.s.x + (x - b.s.x) * f - o.x, b.s.y + (y - b.s.y) * f - o.y))) - out * 2 }; }).sort((p, q) => q.sc - p.sc)[0]; return walk(world, b, l.x, l.y, v); } // 1人: 主から はなれ、広い 方へ 回る → 息が 切れたら さわる
    if (o.ph === 'rush') { if (b === to) { const f = bots.filter((x) => x !== b).map((x) => x.s), dx = b.s.x - o.x, dy = b.s.y - o.y, q = Math.hypot(dx, dy) || 1; void f; const side = { x: b.s.x + dx / q * 2 + (C.x - b.s.x) * 0.25, y: b.s.y + dy / q * 2 + (C.y - b.s.y) * 0.25 }; return walk(world, b, side.x, side.y, v); } return walk(world, b, o.x, o.y, v); }
    if (o.ph === 'mark' && to) return b === to ? walk(world, b, C.x, C.y, v) : walk(world, b, to.s.x + Math.cos(a) * away, to.s.y + Math.sin(a) * away, v);
    walk(world, b, C.x + Math.cos(a) * 1.8, C.y + Math.sin(a) * 1.8, v);
  });
}
// ★5「あらしの森」の 人の まね
const step5 = (w, h, from, goal, bad) => { // 板の 地図（まわりの ふち つき）で 次の 1まい。from・goal … [i, j]
  const key = ([i, j]) => `${i},${j}`, seen = new Map([[key(goal), 0]]), q = [goal]; if (key(from) === key(goal)) return goal;
  while (q.length) { const c = q.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + a, c[1] + b]; if (n[0] < -1 || n[1] < -1 || n[0] > w || n[1] > h || seen.has(key(n))) continue; if (key(n) === key(from)) return c; if (bad(n)) continue; seen.set(key(n), 1); q.push(n); } }
  return null;
};
const G5 = (room) => { const R = FD_ROOM[room], [x, y, w, h] = R.grid; return { x: R.x + x, y: R.y + y, w, h, at: (s) => [Math.floor((s.x - R.x - x) / 2), Math.floor((s.y - R.y - y) / 2)], mid: ([i, j]) => ({ x: R.x + x + i * 2 + 1, y: R.y + y + j * 2 + 1.1 }) }; };
Object.assign(ROOMS, {
  michi(world, bots, g, skill, v) {
    const o = g.st.mi, G = G5('michi'), top = { y: G.y - 1.4 }, walkers = bots.filter((b) => b.s.id !== o.who && !o.out[b.s.id]).sort((a, b) => a.s.y - b.s.y);
    walkers.forEach((b, i) => {
      if (g.st.diz?.[b.s.id] > 0) { b.go = null; return; }
      if (b.go) { if (D2(b.go, b.s) > 0.1) return walk(world, b, b.go.x, b.go.y, v); b.go = null; }
      const c = G.at(b.s), n = o.way.indexOf(c[1] * G.w + c[0]), on = c[0] >= 0 && c[0] < G.w && c[1] >= 0 && c[1] < G.h && n >= 0;
      if (on && n === o.way.length - 1) return walk(world, b, G.mid(c).x, top.y, v);
      if (c[1] < 0) return walk(world, b, G.x + 5, top.y, v);
      let to = o.way[on ? n + 1 : 0]; const known = o.on.includes(to);
      if (!on && b.s.y < G.y + G.h * 2 - 0.2) return walk(world, b, b.s.x, G.y + G.h * 2 + 1, v);
      if (!known) { // 先頭: 声を 聞いて から 1まい 進む。ときどき 聞きまちがえる
        if (i) return;
        if (late(world, b, `w${to}_${o.slip}`, skill)) return;
        if (b.aim !== `${to}_${o.slip}`) { b.aim = `${to}_${o.slip}`; b.miss = world.rng.next() < 0.115 - skill * 0.09; }
        if (b.miss) { const l = [[1, 0], [-1, 0], [0, -1]].map(([a, d]) => [on ? c[0] + a : to % G.w + a, on ? c[1] + d : G.h - 1]).filter(([x, y]) => x >= 0 && x < G.w && y >= 0 && y < G.h && !o.way.includes(y * G.w + x)); b.miss = false; if (l.length) { b.go = G.mid(l[Math.floor(world.rng.next() * l.length)]); return; } }
      }
      const m = G.mid([to % G.w, Math.floor(to / G.w)]);
      if (!on && Math.abs(b.s.x - m.x) > 0.3) return walk(world, b, m.x, G.y + G.h * 2 + 0.9, v);
      walk(world, b, m.x, m.y, v);
    });
  },
  kuzure(world, bots, g, skill, v) {
    const o = g.st.kz, G = G5('kuzure'), q = o.q; if (o.wait > 0 || q.got) return;
    const hole = ([i, j]) => i >= 0 && j >= 0 && i < G.w && j < G.h && (o.f[j * G.w + i] < 0 || (o.f[j * G.w + i] > 0 && o.f[j * G.w + i] < 450)), qc = [q.c % G.w, Math.floor(q.c / G.w)];
    const ways = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [qc[0] + a, qc[1] + b]).filter((c) => !hole(c));
    bots.forEach((b, i) => {
      if (g.st.diz?.[b.s.id] > 0) return;
      if (!(b.think5 > world.now())) { b.think5 = world.now() + (skill > 0.6 ? 180 : 420) + world.rng.next() * 200; const c = G.at(b.s), side = skill > 0.6 && i && ways.length ? ways[i % ways.length] : qc; b.to5 = Math.hypot(q.x - b.s.x, q.y - b.s.y) < 2.4 ? q : ((n) => n && G.mid(n))(step5(G.w, G.h, c, side, hole) || step5(G.w, G.h, c, qc, hole)); }
      if (b.to5) walk(world, b, b.to5.x, b.to5.y, v);
    });
  },
});
function futa(world, bots, g, skill, v) {
  const o = g.st.ku, l = o.l.filter((w) => !w.held), R = FD_ROOM.futa; if (!l.length) return;
  l.forEach((w) => {
    const team = l.length < 2 ? bots : bots.filter((_, i) => (bots.length < 2 ? 0 : i % 2) === o.l.indexOf(w)), near5 = team.slice().sort((a, b) => D2(a.s, w) - D2(b.s, w));
    near5.forEach((b, i) => {
      if (g.st.diz?.[b.s.id] > 0) return;
      if (!(b.think5 > world.now())) { b.think5 = world.now() + (skill > 0.6 ? 160 : 420) + world.rng.next() * 160;
        const rest = w.ph === 'rest', lead = rest ? 0 : 0.4, a = Math.atan2(near5[0].s.y - w.y, near5[0].s.x - w.x) + Math.PI + (i > 1 ? (i % 2 ? 1 : -1) * 1.2 : 0), out = i && !rest ? 1.6 : 0;
        b.to5 = { x: Math.max(R.x + 1.6, Math.min(R.x + 23.4, w.x + Math.cos(w.a) * lead * (out ? 0 : 1) + Math.cos(a) * out)), y: Math.max(R.y + 1.6, Math.min(R.y + 16.4, w.y + Math.sin(w.a) * lead * (out ? 0 : 1) + Math.sin(a) * out)) }; }
      walk(world, b, b.to5.x, b.to5.y, v);
    });
  });
}
// 人の まね: いちばん 近い 物を みんなで 追う。ひとりずつ ちがう 角度から（skill 0 … ただ まっすぐ 追う・1 … まわりこむ）
export function hunt(world, bots, g, skill, speed) {
  const st = g.st; if (st.ph === 'play' && ROOMS[st.room]) { ROOMS[st.room](world, bots, g, skill, speed); return; }
  if (st.ku?.l) { if (st.ph === 'chase') futa(world, bots, g, skill, speed); return; }
  if (st.ku) { if (st.ph === 'chase') kuro(world, bots, g, skill, speed); return; }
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
export async function playRun(seed, n, { star = 1, lv, skill = 0.8, speed = 5.2, game = 'chase', maxMin = 25, on = null, rooms = null, prac = false, before = null } = {}) {
  const { world, bots } = await crew(seed, n, lv ?? [34, 92, 152, 167, 177][star - 1]); before?.(world, bots);
  const t0 = world.now(), run = startFdRun(world, bots.map((b) => b.s), game, star, prac), log = [];
  if (rooms) { run.st.list = rooms; run.st.room = rooms[0]; for (const b of bots) putAt(world, b.s, b.s.map, FD_ROOM[rooms[0]], bots.indexOf(b)); }
  let last = '', life = run.st.life, over = false; const lost = [];
  const play = { world, bots, run, live: () => bots.filter((b) => b.s.inWorld && !b.gone && isFdRunMap(b.s.map)) };
  for (let k = 0; k < maxMin * 1200; k++) {
    const live = play.live(), g = live[0] && sceneOf(world, live[0]), ph = run.hall ? run.hall.ph : g?.st?.ph === 'play' ? g.st.room : g?.st?.ph;
    if (ph && ph !== last) { log.push([ph, Math.round((world.now() - t0) / 1000)]); last = ph; }
    if (run.st?.life < life) { life = run.st.life; lost.push(g?.st?.ku ? (g.st.ph === 'chase' ? 'kuro' : g.st.ph) : g?.st?.room); }
    if ((star > 3 || prac) && !live.length) { over = true; break; } // 練習（prac）: 終わりの 部屋は なく、みんな 広間へ
    if (on) await on(play, k, ph);
    if (run.hall) { if (ph === 'chest') break; } else if (g) hunt(world, live, g, skill, speed);
    await tick(world, bots);
  }
  return { ...play, ok: !!run.hall, sec: Math.round((world.now() - t0) / 1000), log, lost, over };
}
