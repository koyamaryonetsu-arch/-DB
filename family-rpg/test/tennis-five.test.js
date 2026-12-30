// テニスの 家族で対戦・5人（2対3）: 全員 ずっと コートに・サーブの 時の 立つ 所・番が みんなに まわる・自分の 球・とちゅうから 入る・やめる・もどる
import test from 'node:test';
import assert from 'node:assert/strict';
import { svSpot } from '../public/js/shared/tennis-serve.js';
import { serve, spot } from '../public/js/shared/world/tennis-util.js';
import { TENNIS_GAME } from '../public/js/shared/world/tennis.js';
import { FD_LOBBY } from '../public/js/shared/data/family-dungeon.js';
import { TennisGame } from '../public/js/client/tennis.js';
import { shotOf } from '../public/js/shared/tennis-shot.js';
import { playTennis, cutLine, comeBack } from './tennis-play.js';
import { withClock } from './race-play.js';

const SHAPES = [[[0, 1], [2, 3, 4]], [[4, 0, 2], [3, 1]]], far = (l) => Math.min(...l.flatMap((a, i) => l.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))));
test('立つ 所: 3人の 組も、始まりと サーブの 時に 重ならない。打つ人は 線の 後ろ・受ける人は ななめ・のこりは 前と 後ろ', () => {
  for (const teams of SHAPES) {
    const st = { G: { mode: 'vs', teams }, out: [] }, G = st.G; for (const k of [0, 1]) assert.ok(far(teams[k].map((i) => spot(G, k, i))) > 3.5);
    for (const team of [0, 1]) for (let k = 0; k < 12; k++) {
      serve(st, team, k, 0); for (const t of [0, 1]) { const S = t ? -1 : 1, l = teams[t].map((i) => svSpot(G, i)); assert.ok(l.every((q) => q[1] * S < -1)); assert.ok(far(l) > 4, `${JSON.stringify(l)}`); if (l.length > 2) { assert.equal(l.filter((q) => q[1] * S > -5).length, 1, '前は 1人'); const b = l.filter((q) => q[1] * S < -5); assert.ok(b[0][0] * b[1][0] < 0, '後ろは 左右に'); } }
      const S = team ? -1 : 1, a = svSpot(G, G.sv.i), r = svSpot(G, G.sv.r); assert.ok(a[1] * S < -11 && a[0] * r[0] < 0 && r[1] * S > 8);
    }
  }
});
test('順番: 7対0の 試合でも、全員が サーブを 打ち、全員が 受ける。3人の 組の 人は、つぎの 番で 左右が かわる', () => {
  for (const teams of SHAPES) for (const first of [0, 1]) {
    const st = { G: { mode: 'vs', teams }, out: [] }, sv = new Set(), rc = new Set(), side = new Map(); let srv = first;
    for (let n = 0; n < 13; n++, srv ^= 1) { serve(st, srv, n >> 1, 0); const v = st.G.sv; assert.ok(teams[srv].includes(v.i) && teams[1 - srv].includes(v.r)); if (n < 7) { sv.add(v.i); rc.add(v.r); } if (teams[srv].length > 2) { assert.notEqual(side.get(v.i), v.s); side.set(v.i, v.s); } }
    assert.equal(sv.size, 5, 'サーブ'); assert.equal(rc.size, 5, '受ける');
  }
});
test('1〜4人の 番と 立つ 所は 前と 同じ', () => {
  const st = { G: { mode: 'vs', teams: [[0, 1], [2, 3]] }, out: [] }, l = []; for (let k = 0; k < 4; k++) { serve(st, 0, k, 0); l.push([st.G.sv.i, st.G.sv.r, st.G.sv.s]); } assert.deepEqual(l, [[0, 2, 1], [1, 3, -1], [0, 2, -1], [1, 3, 1]]);
  serve(st, 0, 0, 0); assert.deepEqual([0, 1, 2, 3].map((i) => svSpot(st.G, i).slice(0, 2)), [[1.7, -11.7], [-2.4, -3], [-2.6, 9.3], [2.4, 4.6]]); assert.deepEqual([0, 1].map((i) => spot(st.G, 0, i)), [[-2.5, -8.4], [2.5, -8.4]]);
});
test('自分の 球: 3人の うち いつも ちょうど 1人（前で 2人 とれる 時も、だれも いない 時も）', () => {
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; let air = 0;
  for (let n = 0; n < 600; n++) {
    const man = (i, team, y) => ({ i, team, x: rnd() * 9 - 4.5, y }), l = [man(0, 0, -1.5 - rnd() * 9), man(1, 0, -1.5 - rnd() * 9), man(2, 0, -1.5 - rnd() * 9), man(3, 1, 9), man(4, 1, 3)], ps = new Map(l.map((o) => [o.i, o])), G = { teams: [[0, 1, 2], [3, 4]] };
    const b = shotOf({ i: 3, team: 1, x: rnd() * 8 - 4, y: 9, z: 1, t: 1000, kind: n % 3 ? 'hit' : 'high', how: 'ground', q: 'good', ax: rnd() * 2 - 1, ay: 0 }, { id: 1, n: 3 }); const own = l.slice(0, 3).filter((my) => { const g = new TennisGame({}); g.srv = () => 1100; g.st = { my, me: my.i, ps, G }; if (g.airFor(b, my)) air++; return g.mineOf(b); }); assert.equal(own.length, 1, `${n}: ${own.length}人`);
  }
  assert.ok(air > 100);
});
test('5人の 対戦: どの 点でも 全員が コートに いる。全員が サーブと 受けを して、球を 打つ。味方と 打ち合わせに ならない', async () => {
  for (const seed of [3, 8]) {
    const sv = new Set(), rc = new Set(), close = []; let no = '', points = 0; const p = await playTennis({ n: 5, mode: 'vs', seed, skill: 0.6, up: 60, down: 60, jit: 30, stay: true, on: (k, q) => {
      const st = q.run.st, G = st?.G; if (st?.ph !== 'race') return; assert.deepEqual(G.teams.map((l) => l.length).sort(), [2, 3]); assert.equal(new Set(G.teams.flat()).size, 5); for (const x of q.ps) if (x.g.st?.G) assert.equal(x.g.st.G.teams.flat().length, 5);
      const v = G.sv, now = q.world.now(); if (v && G.score.join() !== no) { no = G.score.join(); points++; sv.add(v.i); rc.add(v.r); } if (v && now > v.at && now < v.at + 200) close.push(...G.teams.map((l) => far(l.map((i) => [st.ps.get(i).x, st.ps.get(i).y]))));
    } });
    const R = p.res[0]; assert.equal(Math.max(...R.score), 7); assert.equal(points, R.score[0] + R.score[1]); assert.equal(sv.size, 5); assert.equal(rc.size, 5); assert.ok(Math.min(...close) > 2, `近すぎ ${Math.min(...close)}`); assert.equal(R.l.length, 5); assert.ok(R.l.every((q) => q[1] > 0), '全員 打つ');
    const sent = p.ps.reduce((n, q) => n + q.sent, 0), bad = p.ps.reduce((n, q) => n + q.no, 0); assert.ok(bad <= sent * 0.04, `${bad}/${sent}`); for (const q of p.ps) assert.ok(q.jump < 0.45, `とばない ${q.jump}`);
  }
});
test('4人の 試合に 5人目が 来ると、すぐ 2対3。やめる・切れると コンピューターが 続け、もどると 同じ 席', () => withClock(async () => {
  let step = 0, at = 0, hits = 0; const p = await playTennis({ n: 5, mode: 'vs', seed: 21, skill: 0.7, up: 40, down: 40, stay: true, on: async (k, q) => {
    const st = q.run.st, G = st?.G, s4 = q.bots[4].s; if (!step && st?.ph === 'ride') { step = 1; q.ps[4].g.ev(['q']); q.ps[4].g.send(true); return; } if (st?.ph !== 'race') return; const t = q.world.now() - G.t0, seats = G.teams.flat();
    if (step === 1 && t > 4000) { assert.equal(q.bots[4].s.map, FD_LOBBY); assert.deepEqual(G.teams.map((l) => l.length), [2, 2]); q.run.ids.add(s4.charId); TENNIS_GAME.join(q.world, q.run, s4); q.ps[4].g.game.field.mapId = s4.map; assert.deepEqual(G.teams.map((l) => l.length).sort(), [2, 3]); assert.ok([...st.ps.values()].every((o) => o.id)); step = 2; at = k; }
    else if (step === 2 && k > at + 60 * 10) { const g = q.ps[4].g; assert.ok(g.st.G.teams[g.st.my.team].includes(g.st.me)); assert.ok(q.ps.every((x) => x.g.st.ps.size === 5)); step = 3; at = k; hits = st.ps.get(4).hits; cutLine(q, 4); }
    else if (step === 3 && k > at + 60 * 15) { assert.equal(seats.length, 5); assert.ok(st.ps.get(4).hits > hits, 'かわりに 打つ'); step = 4; at = k; await comeBack(q, 4, { up: 40, down: 40 }); }
    else if (step === 4 && k > at + 150) { const g = q.ps[4].g; assert.equal(g.st.me, 4); assert.ok(g.st.G.teams.flat().includes(4)); step = 5; at = k; const i = G.teams.find((l) => l.length < 3)[0]; hits = i; q.ps[i].g.ev(['q']); q.ps[i].g.send(true); }
    else if (step === 5 && k > at + 60 * 5) { assert.equal(q.bots[hits].s.map, FD_LOBBY); assert.ok(seats.includes(hits) && seats.length === 5, '席は のこる'); step = 6; }
  } }); assert.equal(step, 6); assert.equal(p.res.length, 1);
}));
