// テニスの ボス戦: ボタンの 連打・返すだけの 長い 打ち合い・同じ ねらい方の くり返しでは 勝てない。打ち合いは 1つの 球ごとに 数える（data/tennis-boss.js の LAST・READ・data/tennis.js の MASH）
import test from 'node:test';
import assert from 'node:assert/strict';
import { TennisGame } from '../public/js/client/tennis.js';
import { touchOf } from '../public/js/shared/tennis-ball.js';
import { MASH } from '../public/js/shared/data/tennis.js';
import { FIGHTS, LAST, READ } from '../public/js/shared/data/tennis-boss.js';
import { TIER_FX } from '../public/js/shared/data/job-tier.js';
import { foresee, newBoss, incoming } from '../public/js/shared/world/tennis-boss.js';
import { bossShot } from '../public/js/shared/tennis-boss-ball.js';
import { playTennis, PLAY } from './tennis-play.js';
import { clock, withClock } from './race-play.js';

const noop = () => {}, ball = (id, x, t0, d) => ({ id, by: 'B', side: 0, kind: 'hit', t0, t1: t0 + d, from: [0, 9, 2], to: [x, -7], h: 1, pow: 1, for: 0, curve: 0 });
function rig(boss) { // 絵の ない 1人の 画面
  const g = new TennisGame({ net: { send: noop }, input: { dir: { x: 0, y: 0 }, stack: [] } }), my = { i: 0, team: 0, x: 0, y: -7, vx: 0, vy: 0, f: 0, g: 0, form: { form: 'shot', hue: 'gold', name: '' }, T: TIER_FX[0] }; g.off = g.want = 0; g.fx = g.snd = g.skillFx = noop; g.said = []; g.hud = { judge: (t, q) => g.said.push([t, q]), say: noop };
  g.st = { me: 0, my, f: 1, ps: new Map([[0, my]]), evs: [], fx: [], sentAt: 0, pingAt: 1e12, ph: 'race', no: 1, G: { star: 1, teams: [[0], []], on: [[0], []], balls: [], boss: boss ? { x: 0 } : null, score: [0, 0], t0: 0 } }; g.ev = (e) => g.st.evs.push(e); g.send = noop; return g;
}
const play = (at, boss = true) => withClock(() => { const g = rig(boss), t0 = clock.now, T = t0 + 1500, d = { x: 0, y: 0 }, l = at.map((a) => T + a); g.st.G.balls = [ball(1, 0.4, T - 1000, 1000)]; while (clock.now < T + 700) { clock.step(1000 / 60); const t = clock.now; while (l.length && t >= l[0]) { l.shift(); g.swing('hit', d, t, t); } g.meet(d, t, t); g.suck(16); } const h = g.st.evs.filter((e) => e[0] === 'h'); assert.ok(h.length <= 1); return h[0] && { q: g.said[0][1], word: g.said[0][0], tp: Math.round(h[0][8] - T), mash: h[0][9] }; });
test('連打: おし直しで 時こくは 良く ならず、むだが MASH.n 回から 弱い 球。1回だけの おし直しは かまわない。ボス戦では 言葉を 出さない', async () => {
  const one = await play([0]), early = await play([-300]), two = await play([-300, -40]), miss = await play([-700, -20]), three = await play([-900, -600, -20]), vs = await play([-900, -600, -20], false);
  assert.equal(one.q, 'just'); assert.equal(one.word, 'ちょうど！'); assert.equal(early.q, 'good'); assert.equal(early.word, ''); assert.equal(two.q, 'good'); assert.ok(two.tp < -270, `${two.tp}`); assert.equal(miss.q, 'just'); assert.equal(three.q, 'weak'); assert.ok(three.mash >= MASH.n); assert.equal(three.word, ''); assert.equal(vs.q, 'weak'); assert.equal(vs.word, '押しすぎ…'); assert.equal(vs.mash, three.mash);
  const b = ball(1, 1.4, 0, 1000); assert.equal(touchOf(b, 1000, 1, -7, { mash: MASH.n - 1 }).q, 'just'); assert.equal(touchOf(b, 1000, 1, -7, { mash: MASH.n }).q, 'weak'); assert.equal(touchOf(b, 1000, 0, -7, { mash: MASH.n }), null); assert.equal(touchOf(b, 1000, 0, -7, { mash: 9, skill: true }).q, 'just');
});
test('返すだけの 人: 一度も 落とさなくても、1つの 球は LAST.to の あたりで 終わり、試合も 3分半 までに 負ける', async () => {
  for (const star of [1, 4]) { let top = 0; const r = await playTennis({ n: 1, mode: 'boss', star, skill: 'ret', seed: 5, up: 60, down: 60, jit: 30, stay: true, maxMin: 9, on: (k, q) => { const G = q.run.st?.G; if (G?.boss) { for (const b of G.balls) top = Math.max(top, b.n || 0); if (!G.over) assert.equal(G.top >= G.rally, true); } } }); assert.equal(r.res.length, 1, '終わる'); assert.ok(!r.res[0].win); assert.ok(r.res[0].ms < 300000, `★${star} ${r.res[0].ms}`); assert.ok(top > 8 && top <= LAST.to + 4, `★${star} ${top}`); }
});
test('打ち合いの 数: 球ごと。落とすと はじめから（結果の「いちばん続いた打ち合い」は 試合の 打った 数では ない）', async () => {
  let hits = 0, top = 0, back = 0, was = 0, most = 0, pace = 0, long = []; const real = new Map(); await playTennis({ n: 2, mode: 'boss', star: 2, skill: 'home', seed: 4, up: 60, down: 60, jit: 30, stay: true, on: (k, q) => { const st = q.run.st, G = st?.G; if (!G?.boss) return; const g = q.ps[0].g; if (!g.counted) { g.counted = 1; const ev = g.event.bind(g); g.event = (e, t) => { if (e[0] === 'b' && e[1].kind !== 'toss') { const c = e[4] === 'serve' || !real.has(e[2]) ? 0 : real.get(e[2]) + 1; real.set(e[1].id, c); if (e[1].by !== 'B') most = Math.max(most, c); pace = Math.max(pace, (e[1].n || 0) - c); } ev(e, t); }; } long = [...st.ps.values()].map((p) => p.long_ || 0); if (G.rally < was) back++; was = G.rally; top = G.top; hits = [...st.ps.values()].reduce((a, p) => a + (p.hits || 0), 0); for (const p of st.ps.values()) assert.ok((p.long_ || 0) <= G.top); } });
  assert.equal(top, most, '画面に とどいた 球を 1つずつ 数えた 数と 同じ'); assert.equal(Math.max(...long), most); assert.ok(pace >= 2, '速さの 数 n は 浮いた 返しで 先に すすむ（記録には つかわない）'); assert.ok(back > 4 && top > 3, `${back} ${top}`); assert.ok(top < hits * 0.7 && top <= LAST.to + 4, `${top} / ${hits}`);
});
test('ボスは 読む: 同じ 角・左右 交互・ドロップと 高い球の 交互。まぜて いれば 読めない', () => {
  const S = (l) => l.map((x) => [x, 0]); assert.equal(foresee(S([1, 1, 1, 1]), 0), 1); assert.equal(foresee(S([1, -1, 1, -1, 1, -1, 1]), 0), -1); assert.equal(foresee([[1, -1], [-1, 1], [1, -1], [-1, 1], [1, -1], [-1, 1], [1, -1]], 1), 1); assert.equal(foresee(S([1, -1, -1, 1, 0, 1, 1, -1, 0, 1]), 0), 0); assert.equal(foresee([], 0), 0);
  const go = (xs, star) => { const ps = new Map([[0, { i: 0, id: 'a', job: 'warrior', x: 0, y: -7, team: 0 }]]), st = { ps, out: [], G: { star, n: 1, t0: 0, balls: [], teams: [[0], []], env: null, ids: 0, boss: newBoss(star, 1) } }, B = st.G.boss; xs.forEach((ax, i) => { B.jobs = []; incoming({ rng: { next: () => 0.5 }, now: () => 0 }, st, bossShot({ i: 0, x: 0, y: -8, z: 1, t: 1000 + i * 3000, kind: 'hit', how: 'ground', q: 'good', ax, ay: 0 }, { id: ++st.G.ids, n: 1 }), 1000 + i * 3000); }); return B.mv.at(-1)[4]; };
  for (let s = 1; s <= FIGHTS.length; s++) { assert.ok(go([1, 1, 1, 1, 1, 1], s) > 1.5, `★${s} 同じ 角なら、そちらで 待つ`); assert.ok(Math.abs(go([1, -1, -1, 1, 1, 1, -1, 1, -1, -1], s)) < 1, `★${s} まぜると まん中`); } assert.ok(READ.side > 1);
});
test('★2〜5: 同じ 角ばかり・左右 交互ばかりより、まぜて ねらう ほうが 勝てる', async () => {
  const win = { same: 0, alt: 0, mix: 0 }; for (const star of [2, 4, 5]) for (const how of Object.keys(win)) for (const seed of [1, 2, 3]) { let init = 0; const r = await playTennis({ n: 1, mode: 'boss', star, skill: 'play', seed: seed * 31, up: 60, down: 60, jit: 30, stay: true, on: (k, q) => { if (init || how === 'mix') return; init = 1; const p = q.ps[0]; let s = 1; p.kind_ = { ...PLAY, aim: 1.01, skill: -1, err: 0 }; p.open = () => ['hit', how === 'same' ? 0.95 : (s = -s) * 0.95]; } }); if (r.res[0]?.win) win[how]++; }
  assert.ok(win.mix >= win.same + 3 && win.mix >= win.alt + 2, JSON.stringify(win));
});
