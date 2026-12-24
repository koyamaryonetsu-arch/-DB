// 第148回 A役: 第4幕「わけあう日」の 招待状の 遊び 5しゅ と 仕込みの 大なべを、人の 歩く 速さで 本当に 遊ぶ 手（test/c14d-a.test.js）
import { GUEST_PLAY } from '../public/js/shared/data/story-c14d-guests.js';
import { POT_FROM, POT_NEED } from '../public/js/shared/world/qv-scenes-c14d.js';
import { route, faceTo } from './c14c-hands.js';
import { step, stride, press } from './qb-helpers.js';

export const game14d = (world, c, k) => world.qvScenes?.get(`${c.id}:c14d_${k}`);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const at = ([x, y]) => ({ x: x + 0.5, y: y + 0.5 });
// hands … この 遊びを する 人 / bots … みんな / flag … 立ったら おわり / max … 何 tick まで（途中で やめる）/ speed … 歩き 4.2（小さい 子）・走り 6.2
export async function playGuest(world, bots, hands, c, k, flag, { speed = 4.2, max = 2400 } = {}) {
  const D = GUEST_PLAY[k], t0 = world.now(), path = new Map(), goal = new Map();
  const near = (b, p, r) => { const key = `${Math.floor(p.x)},${Math.floor(p.y)},${r}`; if (goal.get(b) !== key || !path.get(b)?.length) { goal.set(b, key); path.set(b, dist(b.s, p) <= r ? [] : route(world, b.s, (x, y) => Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y) <= r) || []); } if (path.get(b).length) stride(world, b, path.get(b), speed); return dist(b.s, p) <= r + 0.35; };
  for (let i = 0; i < max && !c.flags[flag]; i++) {
    const g = game14d(world, c, k), st = g?.st;
    for (const b of hands) {
      if (!st || st.end || b.s.busy || b.queue.length) continue;
      if (k === 'pot') {
        const on = st.on.has(b.s.id), left = Object.keys(POT_FROM).filter((q) => st.got[q] < POT_NEED), pot = { x: 13.5, y: 21.5 };
        if (on || !left.length) { if (near(b, pot, 1.6) && !on && i % 6 === 0) await press(world, bots, b, faceTo(b, pot)); continue; }
        const p = POT_FROM[left[hands.indexOf(b) % left.length]];
        if (near(b, p, 1.2)) await press(world, bots, b, faceTo(b, p));
      } else if (D.kind === 'chase') {
        const o = [...st.run].filter((q) => q.left).sort((p, q) => dist(p, b.s) - dist(q, b.s))[0];
        if (o) { goal.delete(b); near(b, o, 0.8); if (dist(b.s, o) > 0.8 && dist(b.s, o) < 1.6) stride(world, b, [{ x: o.x, y: o.y }], speed); }
      } else if (D.kind === 'search') {
        const o = st.l.find((q) => !q.got);
        if (o && near(b, o, 1)) await press(world, bots, b, faceTo(b, o));
      } else if (D.kind === 'carry') {
        if (st.on.has(b.s.id)) near(b, at(D.to), 1.3);
        else if (near(b, at(D.from), 1.3)) await press(world, bots, b, faceTo(b, at(D.from)));
      } else if (D.kind === 'fall') {
        const o = [...st.l].sort((p, q) => q.t - p.t)[0];
        if (o) near(b, o, 0.6);
      } else if (D.kind === 'beat') near(b, st.l[st.now], 0.6);
    }
    await step(world, bots);
  }
  return (world.now() - t0) / 1000;
}
