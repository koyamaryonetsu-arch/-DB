// 第142回 Q: サブクエストの 場面（world/qv-scenes.js）を ロボットで 本当に 遊ぶ どうぐ（test/quests-b*.test.js）
import assert from 'node:assert/strict';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { QV_TAKEN, qvFlag, qvKey } from '../public/js/shared/data/quests-v2.js';
import { QB_BY_ID } from '../public/js/shared/data/quests-b.js';
import { setup as setup0, play, place, CLEAR } from './fq-helpers.js';
import { Bot, tickN } from './helpers.js';
export { play, place, CLEAR };

export const setup = async (seed, flags = [], job = 'warrior') => {
  const r = await setup0(seed, { flags: [...CLEAR, 'c2_port_seen', ...flags] });
  r.c.job = job;
  r.c.jobs[job] = r.c.jobs[job] || { lv: 1, b: 0 };
  r.world.sendSelf(r.bot.s);
  return r;
};
// 受けて いる ことに する（場面は とばす）
export const take = (c, id) => { c.flags[QB_BY_ID[id].need] = true; c.flags[qvFlag.met(id)] = true; c.flags[qvFlag.on(id)] = true; c.quests = { ...(c.quests || {}), [qvKey(id)]: QV_TAKEN }; };
export const scene = (world, c, id) => world.qvScenes?.get(`${c.id}:${id}`) || null;
export const isDone = (c, id) => !!c.flags[qvFlag.done(id)];
// 家族を 足す（同じ パーティーに）
export async function family(world, bot, names, flags = []) {
  const out = [];
  for (const n of names) {
    const b = new Bot(world, n);
    await b.login();
    await b.createAndPlay('priest');
    await b.settle();
    const c = world.data.characters[b.char.id];
    for (const f of [...CLEAR, 'c2_port_seen', ...flags]) c.flags[f] = true;
    b.s.repelUntil = 1e15;
    joinParty(world, bot, b);
    await b.settle();
    out.push(b);
  }
  return out;
}
export function joinParty(world, leader, b) {
  leader.send({ t: 'party', action: 'invite', sid: b.s.id });
  b.send({ t: 'party', action: 'accept' });
  assert.equal(b.s.partyId, leader.s.partyId, '家族の パーティー');
}
// 全員の へんじを 送って 時間を すすめる
export async function step(world, bots, n = 1) {
  for (let i = 0; i < n; i++) {
    for (const c2 of world.battles.values()) {
      if (c2.battle.over || c2.done) continue;
      c2.done = true;
      for (const e of c2.battle.enemies.filter((q) => q.alive)) c2.battle.kill(e);
      c2.battle.checkEnd();
    }
    for (const b of bots) b.flushQueue();
    await tickN(world, 1);
    for (const b of bots) b.flushQueue();
  }
}
// だれも 台本の 中に いなく なるまで
export async function quiet(world, bots, max = 4000) {
  for (let i = 0; i < max; i++) {
    await step(world, bots);
    if (bots.every((b) => !b.s.busy && !b.queue.length) && !world.battles.size) { await step(world, bots, 3); if (bots.every((b) => !b.s.busy)) return true; }
  }
  return false;
}
// (x, y) への 道（マスの まん中）
export function pathTo(world, s, tx, ty) {
  const m = MAPS[s.map], has = world.hasFlagFn(s), W = m.w;
  const sx = Math.floor(s.x), sy = Math.floor(s.y);
  const prev = new Map([[sy * W + sx, null]]), q = [[sx, sy]];
  for (let n = 0; n < q.length; n++) {
    const [x, y] = q[n];
    if (x === tx && y === ty) break;
    for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) {
      const nx = x + dx, ny = y + dy, k = ny * W + nx;
      if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || prev.has(k) || isBlocked(m, nx, ny, has) || m.warpAt.has(k)) continue;
      prev.set(k, [x, y]);
      q.push([nx, ny]);
    }
  }
  if (!prev.has(ty * W + tx)) return null;
  const out = [];
  for (let c = [tx, ty]; c; c = prev.get(c[1] * W + c[0])) out.unshift({ x: c[0] + 0.5, y: c[1] + 0.5 });
  return out.slice(1);
}
// 1コマ（50ms）ぶん 歩く。speed … 1びょうに 何マス（人が 歩くのは 4.6・走ると 6.2）。ついたら true
export function stride(world, b, path, speed = 5) {
  const s = b.s;
  if (s.busy || !path.length) return !path.length;
  let left = speed * 0.05, x = s.x, y = s.y, dir = s.dir;
  while (left > 1e-6 && path.length) {
    const p = path[0], d = Math.hypot(p.x - x, p.y - y);
    if (Math.abs(p.x - x) > 0.01) dir = p.x > x ? 'right' : 'left'; else if (Math.abs(p.y - y) > 0.01) dir = p.y > y ? 'down' : 'up';
    if (d <= left) { x = p.x; y = p.y; path.shift(); left -= d; } else { x += (p.x - x) / d * left; y += (p.y - y) / d * left; left = 0; }
  }
  b.send({ t: 'move', x, y, dir, moving: true, seq: s.posSeq });
  return !path.length;
}
export async function goTo(world, bots, b, tx, ty, speed = 5, max = 1500) {
  let path = pathTo(world, b.s, Math.floor(tx), Math.floor(ty));
  assert.ok(path, `${b.s.map} ${Math.floor(b.s.x)},${Math.floor(b.s.y)} → ${tx},${ty} の 道`);
  for (let i = 0; i < max; i++) {
    if (b.s.busy) { await step(world, bots); continue; }
    if (stride(world, b, path, speed)) return true;
    await step(world, bots);
  }
  return false;
}
// 目の 前を しらべる
export async function press(world, bots, b, dir = b.s.dir) {
  b.s.dir = dir;
  b.send({ t: 'interact', kind: 'tile', x: b.s.x, y: b.s.y });
  await step(world, bots);
}
// 台本の 選たくしを 文で えらぶ。pick … [[文の 一部, えらぶ 番号], …]（ない 時は 0）
export function answers(b, pick) {
  const orig = (b.onMsg0 ||= b.onMsg.bind(b)); // なんども よんでも 重ねない
  b.onMsg = (m) => {
    if (m.t === 'script' && !m.spectator) {
      const last = m.steps[m.steps.length - 1];
      if (last?.[0] === 'choice') {
        const h = pick.find(([t]) => String(last[1]).includes(t) || last[2].some((o) => String(o.label ?? o).includes(t)));
        b.choice = h ? (typeof h[1] === 'function' ? h[1](last) : h[1]) : 0;
      }
    }
    orig(m);
  };
}
