// 近くへ 続けて 来た 2つの 球・味方と 同じ 球を 打った 時の 見え方（client/tennis.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { TennisGame } from '../public/js/client/tennis.js';
import { shotOf } from '../public/js/shared/tennis-shot.js';
import { ballAt } from '../public/js/shared/tennis-ball.js';
import { TIER_FX } from '../public/js/shared/data/job-tier.js';
import { playTennis } from './tennis-play.js';
import { clock, withClock } from './race-play.js';

const noop = () => {}, mini = (id, x, t0, d) => ({ id, by: 'B', side: 0, kind: 'mini', t0, t1: t0 + d, from: [0, 11, 4], to: [x, -7], h: 1, pow: 1, for: 0, curve: 0 });
function rig(boss = true) { // 絵の ない 1人の 画面
  const g = new TennisGame({ net: { send: noop }, input: { dir: { x: 0, y: 0 }, stack: [] } }), form = { form: 'shot', hue: 'gold', name: '' }, man = (i, team, x, y) => ({ i, team, x, y, vx: 0, vy: 0, f: 0, g: 0, form, T: TIER_FX[0] }), my = man(0, 0, 0, -7); g.off = g.want = 0; g.fx = g.snd = g.skillFx = noop; g.said = []; g.hud = { judge: (t, q) => g.said.push(q), say: noop };
  g.st = { me: 0, my, f: 1, ps: new Map([[0, my], [1, man(1, 0, 2, -7)], [2, man(2, 1, -2, 8)]]), evs: [], fx: [], sentAt: 0, pingAt: 1e12, ph: 'race', no: 1, G: { star: 1, teams: boss ? [[0, 1], []] : [[0, 1], [2]], balls: [], boss: boss ? { x: 0 } : null, score: [0, 0], t0: 0 } }; g.ev = (e) => g.st.evs.push(e); g.send = noop; return g;
}
test('ため中に もう 1回 おすと、先に 来る 球から 順に 両方 ふる。1つだけの 時の 連打は、1回だけ', () => withClock(() => {
  for (const [gap, first] of [[300, 1], [-300, 2], [230, 1], [120, 1]]) { const g = rig(), t0 = clock.now; g.st.G.balls = [mini(1, 0.4, t0 - 600, 1000), mini(2, -0.5, t0 - 600, 1000 + gap)]; const now = () => clock.now, d = { x: 0, y: 0 }; let n = 0;
    for (let k = 0; k < 90; k++) { clock.step(1000 / 60); const t = now(); if (k === 4 || k === 19) { n++; g.swing('hit', d, t, t); } g.meet(d, t, t); g.suck(16); } assert.equal(n, 2); const hits = g.st.evs.filter((e) => e[0] === 'h'); assert.deepEqual(hits.map((e) => e[1]).sort(), [1, 2], `${gap}`); assert.equal(hits[0][1], first, `${gap} の 順`); assert.ok(hits[1][2] - hits[0][2] >= 200); }
  const g = rig(), t0 = clock.now, d = { x: 0, y: 0 }; g.st.G.balls = [mini(1, 0.4, t0 - 400, 1000)]; for (let k = 0; k < 90; k++) { clock.step(1000 / 60); if (k % 16 === 2 && k < 40) g.swing('hit', d, clock.now, clock.now); g.meet(d, clock.now, clock.now); } assert.equal(g.st.evs.filter((e) => e[0] === 'h').length, 1);
}));
test('味方と 同じ 球を 打った: 自分の 球は 消えず・とばず、味方の 球へ なめらかに うつる。取り消しだけ 来た 時も 同じ', () => withClock(() => {
  for (const kind of ['b', 'n']) { const g = rig(false), d = { x: 1, y: 0 }, t0 = clock.now, b = { ...shotOf({ i: 2, team: 1, x: -2, y: 8, z: 1, t: t0 - 700, kind: 'hit', how: 'ground', q: 'good', ax: 0, ay: 0 }, { id: 5, n: 3 }), to: [0.6, -7] }; g.st.G.balls = [b]; let last = null, sent = 0, swapped = 0, far = 0;
    for (let k = 0; k < 110; k++) { clock.step(1000 / 60); const t = clock.now; if (k === 3) g.swing('hit', d, t, t); g.meet(d, t, t); const hit = g.st.evs.find((e) => e[0] === 'h'); if (hit && !sent) sent = t;
      if (sent && !swapped && t > sent + 160) { swapped = t; if (kind === 'b') g.event(['b', shotOf({ i: 1, team: 0, x: 1.6, y: -7, z: 1, t: sent - 120, kind: 'hit', how: 'ground', q: 'good', ax: -1, ay: 0 }, { id: 9, n: 4 }), 5, 'good', 'ground', 0, 0], t); else g.event(['n', 5], t); }
      const l = g.st.G.balls.filter((q) => q.kind !== 'toss'); assert.equal(l.length, 1, 'いつも 1つ'); const a = ballAt(l[0], t), o = g.offOf(l[0], t), p = [a.x + o[0], a.y + o[1]]; if (last) { const v = Math.hypot(p[0] - last[0], p[1] - last[1]); far = Math.max(far, v); } last = p; if (swapped && t > swapped + 440) assert.deepEqual(o.map(Math.abs), [0, 0, 0]); }
    assert.ok(swapped); assert.ok(far < (kind === 'b' ? 1.05 : 1.6), `${kind} 1コマで ${far.toFixed(2)}マス`); }
}));
test('2対2・おくれ 150ミリ秒: 味方と 重なっても、点は どの 画面も サーバーと 同じ。取り消しで 前の 球が もどって 見えない', async () => {
  let back = 0; const p = await playTennis({ n: 4, mode: 'vs', up: 150, down: 150, jit: 30, skill: 0.6, seed: 5, stay: true, maxMin: 4, on: (k, q) => { for (const o of q.ps) if (o.g.st && !o.w) { o.w = 1; const e = o.g.event.bind(o.g); o.g.event = (x, n) => { const was = o.g.st.G.balls.length; if (x[0] === 'p') (o.pts ||= []).push(x[2].join()); e(x, n); if (x[0] === 'n' && o.g.st.G.balls.some((b) => b.miss) && was) back++; }; } } });
  assert.equal(p.res.length, 1); const L = p.ps.map((o) => o.pts), n = Math.min(...L.map((l) => l.length)); assert.ok(n > 5); for (const l of L) assert.deepEqual(l.slice(0, n), L[0].slice(0, n)); assert.ok(back <= 2, `もどった ${back}`);
});
test('自分たちへ 来る 球: 打つ 時には、見える 所と 本当の 所が ずれない（おくれ 40・150ミリ秒）', async () => {
  for (const up of [40, 150]) { let n = 0, bad = 0; await playTennis({ n: 2, mode: 'vs', star: 3, up, down: up, jit: up / 5, skill: 'home', seed: 2, stay: true, maxMin: 3, on: (k, q) => { for (const o of q.ps) if (o.g.st && !o.w) { o.w = 1; const g = o.g, S = g.strike.bind(g); g.strike = (b, ...a) => { if (b.kind !== 'toss') { n++; const f = g.offOf(b, performance.now()); if (Math.hypot(f[0], f[1]) > 0.5) bad++; } S(b, ...a); }; } } }); assert.ok(n > 20 && bad / n < 0.03, `${up}: ${bad}/${n}`); }
});
