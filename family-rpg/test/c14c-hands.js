// 第147回 A役: 第3幕「四つのほしがり」の 4つの 遊びを、人の 速さで 本当に 遊ぶ 手（test/c14c-a.test.js）
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C14C_PART, C14C_MAP } from '../public/js/shared/maps/c14c-names.js';
import { WATER_POS, FLOW14C, BREAD_ROWS, BREAD_POS, LAMP_ROWS, LAMP_POS, WIND_ROWS, WIND_POS } from '../public/js/shared/maps/c14c-rows.js';
import { sees, freeSky, PLAYS14C } from '../public/js/shared/world/qv-scenes-c14c.js';
import { step, stride, press } from './qb-helpers.js';

const D4 = [[0, -1], [0, 1], [1, 0], [-1, 0]];
const DIR = { '0,-1': 'up', '0,1': 'down', '1,0': 'right', '-1,0': 'left' };
export const game = (world, c, k) => world.qvScenes?.get(`${c.id}:c14c_${k}`);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const faceTo = (b, p) => { const dx = p.x - b.s.x, dy = p.y - b.s.y; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; };
// 道（場面の 物・よけたい マスも 数える）。ok(x,y) … 行き先
export function route(world, s, goal, { avoid = () => false, block = [] } = {}) {
  const m = MAPS[s.map], has = world.hasFlagFn(s), W = m.w, no = new Set(block.map(([x, y]) => y * W + x));
  const sx = Math.floor(s.x), sy = Math.floor(s.y), prev = new Map([[sy * W + sx, null]]), q = [[sx, sy]];
  let end = null;
  for (let n = 0; n < q.length && !end; n++) {
    const [x, y] = q[n];
    if (goal(x, y)) { end = [x, y]; break; }
    for (const [dx, dy] of D4) {
      const nx = x + dx, ny = y + dy, k = ny * W + nx;
      if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || prev.has(k) || no.has(k) || isBlocked(m, nx, ny, has) || m.warpAt.has(k) || avoid(nx, ny)) continue;
      prev.set(k, [x, y]); q.push([nx, ny]);
    }
  }
  if (!end) return null;
  const out = [];
  for (let c = end; c; c = prev.get(c[1] * W + c[0])) out.unshift({ x: c[0] + 0.5, y: c[1] + 0.5 });
  return out.slice(1);
}
const ready = async (world, bots, b) => { for (let i = 0; i < 400 && (b.s.busy || b.queue.length); i++) await step(world, bots); };
async function walk(world, bots, b, path, speed = 4.6, each = null) {
  for (let i = 0; i < 2000 && path?.length; i++) {
    if (b.s.busy) { await step(world, bots); continue; }
    if (each && (await each())) return false;
    if (stride(world, b, path, speed)) break;
    await step(world, bots);
  }
  return !path?.length;
}
const done = (c, k, i) => !!c.flags[C14C_PART[k][i]];

export const HANDS14C = {
  // 水路 n（0〜3）。lazy … じゃまな 物を さわらない（あふれるのに まかせる）
  async water(world, bots, b, c, n, { speed = 5.6, lazy = false } = {}) {
    const P = WATER_POS.st[n], F = FLOW14C[n], i = Math.min(2, n), W = () => game(world, c, 'water')?.st.w[n], blk = () => { const g = game(world, c, 'water'); return g ? PLAYS14C.water.block(g) : []; };
    const go = async (fn) => { await ready(world, bots, b); const p = route(world, b.s, fn, { block: blk() }); if (!p) return false; await walk(world, bots, b, p, speed); return true; };
    if (!W()?.on) { if (!(await go((x, y) => dist({ x, y }, P.wheel) <= 1.1))) throw new Error(`水 ${n}: ハンドルへ 行けない`); await press(world, bots, b, faceTo(b, { x: P.wheel.x + 0.5, y: P.wheel.y + 0.5 })); }
    for (let t = 0; t < 900 && !done(c, 'water', i) && !W()?.end; t++) {
      const w = W(); if (!w) { await step(world, bots, 4); continue; }
      const o = w.obs.find((q) => (q.t === 'gate' ? q.up <= 0 && !q.free : q.hp > 0) && q.d > w.f - 0.5);
      if (!o || lazy) { await step(world, bots, 8); await ready(world, bots, b); continue; }
      const cell = F.cells.filter((q) => q.d < o.d).sort((p, q) => dist({ x: p.x + 0.5, y: p.y + 0.5 }, o) - dist({ x: q.x + 0.5, y: q.y + 0.5 }, o))[0];
      if (dist(b.s, o) > 1.8 && !(await go((x, y) => x === cell.x && y === cell.y))) { await go((x, y) => dist({ x: x + 0.5, y: y + 0.5 }, o) < 1.8); }
      if (o.t === 'gate' && w.f < o.d - 7) { await step(world, bots, 4); continue; }
      await ready(world, bots, b); await press(world, bots, b, faceTo(b, o)); await step(world, bots, 5);
    }
  },
  async hush(world, bots, b, c, n, { speed = 4.6, careful = true } = {}) {
    const H = BREAD_POS.hush[n], i = [0, 2][n];
    for (let t = 0; t < 30 && !done(c, 'bread', i); t++) {
      await ready(world, bots, b);
      const p = route(world, b.s, (x, y) => dist({ x, y }, H.at) < 1.5, { avoid: careful ? (x, y) => BREAD_ROWS[y][x] === '!' : () => false });
      if (!p) throw new Error(`足音 ${n}: 道が ない`);
      await walk(world, bots, b, p, speed, async () => {
        const g = game(world, c, 'bread'); if (!careful || !g) return done(c, 'bread', i);
        if ((g.st.n.get(b.s.id) || 0) > 0.72) while ((game(world, c, 'bread').st.n.get(b.s.id) || 0) > 0.1) await step(world, bots);
        return done(c, 'bread', i);
      });
      await step(world, bots, 20); await ready(world, bots, b);
    }
  },
  async cart(world, bots, b, c, { order = [[0, -1], [5, 1], [1, -1], [2, 1], [3, -1], [4, 1]] } = {}) {
    const C = BREAD_POS.cart, blk = [-1, 0, 1].map((d) => [C.x + d, C.y]);
    for (const [i, side] of order) {
      const sp = BREAD_POS.sacks[i], sc = { x: sp.x + 0.5, y: sp.y + 0.5 };
      await ready(world, bots, b);
      await walk(world, bots, b, route(world, b.s, (x, y) => dist({ x: x + 0.5, y: y + 0.5 }, sc) < 1.1, { block: blk })); await press(world, bots, b, faceTo(b, sc)); await step(world, bots, 4);
      const to = { x: C.x + (side < 0 ? -1 : 2), y: C.y + 1 };
      await walk(world, bots, b, route(world, b.s, (x, y) => x === to.x && y === to.y, { block: blk })); await press(world, bots, b, 'up'); await step(world, bots, 4);
    }
    for (let t = 0; t < 40 && !done(c, 'bread', 1); t++) await step(world, bots, 10);
    await ready(world, bots, b);
  },
  async lamp(world, bots, b, c, i, { bat = true } = {}) {
    const S = LAMP_POS.st[i], to = { x: S.to.x + 0.5, y: S.to.y + 0.5 }, from = { x: S.from.x + 0.5, y: S.from.y + 0.5 }, m = MAPS[C14C_MAP.lamp];
    const has = world.hasFlagFn(b.s), D = new Map(), q0 = [[S.to.x, S.to.y]]; D.set(S.to.y * m.w + S.to.x, 0);
    for (let n = 0; n < q0.length; n++) for (const [dx, dy] of D4) { const x = q0[n][0] + dx, y = q0[n][1] + dy, k = y * m.w + x; if (D.has(k) || isBlocked(m, x, y, has)) continue; D.set(k, D.get(q0[n][1] * m.w + q0[n][0]) + 1); q0.push([x, y]); }
    const far = (p) => D.get(Math.floor(p.y) * m.w + Math.floor(p.x)) ?? 999;
    for (let t = 0; t < 160 && !done(c, 'lamp', i); t++) {
      await ready(world, bots, b);
      const Q = game(world, c, 'lamp')?.st.set;
      if (!Q || Q.i !== i) { await step(world, bots, 5); continue; }
      const lit = Q.l.filter((l) => l.lit && !l.on && !l.bat);
      if (lit.some((l) => sees(l, to))) { await step(world, bots, 10); continue; }
      const front = [from, ...lit].sort((a, z) => (a === from ? 900 : far(a)) - (z === from ? 900 : far(z)))[0];
      let mine = Q.l.find((l) => l.on === b.s.id);
      if (!mine) {
        const free = Q.l.filter((l) => !l.on && !l.bat && !l.lit).sort((a, z) => dist(a, b.s) - dist(z, b.s))[0];
        if (free && (!bat || dist(free, b.s) < 6)) { await walk(world, bots, b, route(world, b.s, (x, y) => dist({ x: x + 0.5, y: y + 0.5 }, free) < 1.1)); await press(world, bots, b, faceTo(b, free)); } else if (bat) { await press(world, bots, b, b.s.dir); await step(world, bots, 26); } else { const back = lit.filter((l) => l !== front).sort((a, z) => far(z) - far(a))[0]; await walk(world, bots, b, route(world, b.s, (x, y) => dist({ x: x + 0.5, y: y + 0.5 }, back) < 1.1)); await press(world, bots, b, faceTo(b, back)); }
        mine = game(world, c, 'lamp')?.st.set?.l.find((l) => l.on === b.s.id);
        if (!mine) { await step(world, bots, 4); continue; }
      }
      const cells = [...D.keys()].map((k) => ({ x: k % m.w + 0.5, y: Math.floor(k / m.w) + 0.5 })).filter((p) => far(p) > 0 && sees(p, front) && !Q.l.some((l) => !l.on && Math.floor(l.x) === Math.floor(p.x) && Math.floor(l.y) === Math.floor(p.y))).sort((a, z) => far(a) - far(z));
      const goal = cells[0];
      const p = route(world, b.s, (x, y) => x === Math.floor(goal.x) && y === Math.floor(goal.y)); if (!p) { await step(world, bots, 4); continue; }
      await walk(world, bots, b, p);
      const wall = D4.find(([dx, dy]) => '#wLGx<'.includes(LAMP_ROWS[Math.floor(b.s.y) + dy]?.[Math.floor(b.s.x) + dx] ?? '#')), back = D4.map(([dx, dy]) => [dx, dy]).sort((a, z) => dist({ x: b.s.x + a[0], y: b.s.y + a[1] }, front) - dist({ x: b.s.x + z[0], y: b.s.y + z[1] }, front))[0];
      await press(world, bots, b, DIR[(wall || back).join()]); await step(world, bots, 14);
    }
  },
  async wind(world, bots, b, c, i, { think = 10 } = {}) {
    const S = WIND_POS.st[i], K = () => game(world, c, 'wind')?.st.k[i], on = (q) => b.s.x >= q.x && b.s.y >= q.y && b.s.x < q.x + 3 && b.s.y < q.y + 3;
    let moves = 0;
    const plan = (q, others, goal) => { // うちわの 手を さがす
      const key = (x, y) => `${x},${y}`, prev = new Map([[key(q.x, q.y), null]]), l = [[q.x, q.y]];
      for (let n = 0; n < l.length; n++) {
        const [x, y] = l[n];
        if (goal(x, y)) { let k = key(x, y), last = null; while (prev.get(k)) { last = prev.get(k); k = key(last[0], last[1]); } return last ? last[2] : 'here'; }
        for (const [dx, dy] of D4) { let m = 0; while (m < 4 && freeSky(S.box, x + dx * (m + 1), y + dy * (m + 1), others)) m++; const a = x + dx * m, z = y + dy * m; if (m && !prev.has(key(a, z))) { prev.set(key(a, z), [x, y, [dx, dy]]); l.push([a, z]); } }
      }
      return null;
    };
    for (let t = 0; t < 400 && !done(c, 'wind', i); t++) {
      await ready(world, bots, b);
      const ks = K(); if (!ks) { await step(world, bots, 5); continue; }
      const mine = ks.find(on);
      if (!mine) {
        if (b.s.y < S.goal + 1 && b.s.y > S.goal - 3) { const p = route(world, b.s, (x, y) => y === S.goal); if (p?.length) await walk(world, bots, b, p); await step(world, bots, 6); if (!S.bells || game(world, c, 'wind').st.bell.size >= 3) { await step(world, bots, 40); continue; } }
        const q = ks.slice().sort((a, z) => dist({ x: a.x + 1.5, y: a.y + 1.5 }, b.s) - dist({ x: z.x + 1.5, y: z.y + 1.5 }, b.s))[0], up = q.y > b.s.y;
        const ey = up ? q.y - 1 : q.y + 3, xs = [q.x + 1, q.x, q.x + 2].filter((x) => WIND_ROWS[ey]?.[x] === '.'); // がけの はし → 凧の 上へ
        if (!xs.length) { await step(world, bots, 20); continue; }
        const p = route(world, b.s, (x, y) => y === ey && x === xs[0]); if (!p) { await step(world, bots, 10); continue; }
        await walk(world, bots, b, [...p, { x: xs[0] + 0.5, y: ey + (up ? 1.5 : -0.5) }, { x: q.x + 1.5, y: q.y + 1.5 }], 4.6);
        continue;
      }
      const g = game(world, c, 'wind'), others = ks.filter((q) => q !== mine), bells = S.bells?.filter((_, n) => !g.st.bell.has(n)) || [];
      let mv = bells.length ? bells.map((l) => plan(mine, others, (x, y) => l.x >= x - 1 && l.x <= x + 3 && l.y >= y - 1 && l.y <= y + 3)).find((v) => v && v !== 'here') : plan(mine, others, (x, y) => y === S.goal + 1 && WIND_ROWS[S.goal][x + 1] === '.');
      if (!mv) { await step(world, bots, 10); continue; }
      if (mv === 'here') { await walk(world, bots, b, [{ x: mine.x + 1.5, y: mine.y + 0.5 }, { x: mine.x + 1.5, y: S.goal + 0.5 }, { x: mine.x + 1.5, y: S.goal - 0.5 }]); await step(world, bots, 30); continue; }
      moves++;
      await press(world, bots, b, DIR[mv.join()]); await step(world, bots, think);
    }
    return moves;
  },
};
