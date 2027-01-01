// テニスの 対戦: 連打だけでは 勝てない（むだな おし直しは 強さを 良く しない・2.6秒に 2回から 弱い 球。1回だけなら かまわない）・光の壁は 立って いる 間に 来た 球を 返す
import test from 'node:test';
import assert from 'node:assert/strict';
import { TennisGame } from '../public/js/client/tennis.js';
import { touchOf, lateOf } from '../public/js/shared/tennis-ball.js';
import { shotOf } from '../public/js/shared/tennis-shot.js';
import { step } from '../public/js/shared/world/tennis-play.js';
import { MASH, WALL_MS } from '../public/js/shared/data/tennis.js';
import { TIER_FX } from '../public/js/shared/data/job-tier.js';
import { playTennis } from './tennis-play.js';
import { winRate } from '../tools/sim-tennis.mjs';
import { clock, withClock } from './race-play.js';

const noop = () => {}, ball = (T) => ({ ...shotOf({ i: 1, team: 1, x: 0, y: 9, z: 1, t: T - 1000, kind: 'hit', how: 'ground', q: 'good', ax: 0, ay: 0 }, { id: 1, fast: 1, n: 3 }), t0: T - 1000, t1: T });
function rig() { // 絵の ない 1人の 画面
  const g = new TennisGame({ net: { send: noop }, input: { dir: { x: 0, y: 0 }, stack: [] } }), my = { i: 0, team: 0, x: 0, y: -8, vx: 0, vy: 0, f: 0, g: 0, form: { form: 'shot', hue: 'gold', name: '' }, T: TIER_FX[0] }; g.off = g.want = 0; g.fx = g.snd = g.skillFx = noop; g.said = []; g.hud = { judge: (t, q) => g.said.push([t, q]), say: noop };
  g.st = { me: 0, my, f: 1, ps: new Map([[0, my]]), evs: [], fx: [], sentAt: 0, pingAt: 1e12, ph: 'race', no: 1, G: { star: 1, teams: [[0], [1]], balls: [], score: [0, 0], wall: [0, 0], wallT: [0, 0], t0: 0 } }; g.ev = (e) => g.st.evs.push(e); g.send = noop; return g;
}
const play = (at, f = 0) => withClock(() => { const g = rig(), t0 = clock.now, T = t0 + 1500, d = { x: 0, y: 0 }, l = at.map((a) => T + a), b = ball(T); g.st.my.f = f; g.st.my.x = b.to[0]; g.st.my.y = b.to[1]; g.st.G.balls = [b]; while (clock.now < T + 700) { clock.step(1000 / 60); const t = clock.now; while (l.length && t >= l[0]) { l.shift(); g.swing('hit', d, t, t); } g.meet(d, t, t); g.suck(16); } const h = g.st.evs.find((e) => e[0] === 'h'); return h && { q: g.said[0][1], word: g.said[0][0], tp: Math.round(h[8] - T), mash: h[9] }; });
test('1回・あわてて 2回は ふつうに 打てる。おし直しで 時こくは 良く ならない。3回からは「押しすぎ」の 弱い 球', async () => {
  const one = await play([0]), two = await play([-300, -40]), miss = await play([-700, -20]), three = await play([-900, -600, -20]), many = await play([-1000, -760, -520, -280, -40]), sure = await play([-900, -600, -20], 2);
  assert.equal(one.q, 'just'); assert.equal(two.q, 'good'); assert.ok(two.tp < -270, `${two.tp}`); assert.equal(two.mash, 1); assert.equal(miss.q, 'just'); assert.equal(three.q, 'weak'); assert.equal(three.word, '押しすぎ…'); assert.ok(!many || many.q === 'weak'); assert.equal(sure.q, 'weak', '回復の 間も 同じ');
});
test('サーバーも 同じ 決まり: むだが MASH.n 回から 弱く、うでも のびない。技は 別', () => {
  const b = ball(1000), [x, y] = b.to, q = (dx, o) => touchOf(b, 1000, x + dx, y, o); assert.equal(q(0.4, { mash: MASH.n - 1 }).q, 'just'); assert.equal(q(0.4, { mash: MASH.n }).q, 'weak'); assert.ok(q(1.4)); assert.equal(q(1.4, { mash: MASH.n }), null); assert.equal(q(1.4, { mash: 9, skill: true }).q, 'just');
});
test('球を 追って 連打する だけでは、どの 強さの コンピューターにも、ふつうの 人より 勝てない', async () => {
  for (const cpu of [0, 1, 3]) { const [m, a] = await winRate({ n: 1, cpu, skill: 'mash170' }, 12), [h, b] = await winRate({ n: 1, cpu }, 12), pt = ([w, l]) => w / (w + l); assert.ok(m <= h && pt(a) < pt(b) - 0.06, `強さ${cpu} 連打 ${m} ${pt(a)}・ふつう ${h} ${pt(b)}`); }
});
test('光の壁: 立って いる 間に 来た 球は、落ちるのが 後でも 返す。きえた 後に 来た 球は 返さない。画面にも きえる 時こくが とどく（入り直しても）', async () => {
  for (const [late, saved] of [[-20, true], [60, false]]) { let ok = 0; await playTennis({ n: 2, seed: 3, skill: 'home', stay: true, maxMin: 3, on: (k, q) => {
    const st = q.run.st, G = st.G; if (st.ph !== 'race' || !G || G.sv || !G.balls.length) return; const now = q.world.now(), T = Math.round(now + 300), b = { ...ball(T + late), id: 9001, side: 0 }; G.wall = [1, 0]; G.wallT = [T, 0]; G.balls = [b]; st.out = []; for (const p of st.ps.values()) Object.assign(p, { last: now + 1e5 });
    const at = (t) => step(q.world, st, t); at(T + 40); assert.equal(G.wall[0], saved ? 1 : 0); at(b.t1 + lateOf(b) + 600); assert.equal(G.balls.some((o) => o.by === 'W'), saved); assert.equal(G.score[1], saved ? 0 : 1); assert.equal(G.wall[0], 0); ok = 1; return false;
  } }); assert.ok(ok); }
  let seen = 0, again = 0; await playTennis({ n: 2, seed: 2, skill: 'home', jobs: ['elem_teacher'], stay: true, maxMin: 3, on: (k, q) => { const st = q.run.st, G = st.G; if (st.ph !== 'race' || !G) return; for (const p of st.ps.values()) p.gauge = 1; const C = q.ps[1].g.st?.G; if (!C || !G.wall[0] || !C.wall[0]) return; assert.equal(C.wallT[0], G.wallT[0]); assert.ok(G.wallT[0] - q.world.now() <= WALL_MS * 1.3); if (!seen++) q.ps[1].g.st = null; else if (seen > 1) { again = 1; return false; } } }); assert.ok(seen && again);
});
