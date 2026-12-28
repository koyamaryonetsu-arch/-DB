// テニスの 連打: むだな 空振り・おし直しが 続くと、つぎの 1球は 弱く、うでも のびない。1回だけの おし直しは かまわない（画面 client/tennis.js・サーバー world/tennis-hit.js・決まり data/tennis.js の MASH）
import test from 'node:test';
import assert from 'node:assert/strict';
import { TennisGame } from '../public/js/client/tennis.js';
import { touchOf } from '../public/js/shared/tennis-ball.js';
import { MASH } from '../public/js/shared/data/tennis.js';
import { TIER_FX } from '../public/js/shared/data/job-tier.js';
import { land } from '../public/js/shared/world/tennis-boss.js';
import { playTennis } from './tennis-play.js';
import { clock, withClock } from './race-play.js';

const noop = () => {}, mini = (id, x, t0, d) => ({ id, by: 'B', side: 0, kind: 'mini', t0, t1: t0 + d, from: [0, 11, 4], to: [x, -7], h: 1, pow: 1, for: 0, curve: 0 });
function rig() { // 絵の ない 1人の 画面
  const g = new TennisGame({ net: { send: noop }, input: { dir: { x: 0, y: 0 }, stack: [] } }), form = { form: 'shot', hue: 'gold', name: '' }, my = { i: 0, team: 0, x: 0, y: -7, vx: 0, vy: 0, f: 0, g: 0, form, T: TIER_FX[0] }; g.off = g.want = 0; g.fx = g.snd = g.skillFx = noop; g.said = []; g.hud = { judge: (t, q) => g.said.push([t, q]), say: noop };
  g.st = { me: 0, my, f: 1, ps: new Map([[0, my]]), evs: [], fx: [], sentAt: 0, pingAt: 1e12, ph: 'race', no: 1, G: { star: 1, on: [[0], []], balls: [], boss: { x: 0 }, score: [0, 0], t0: 0 } }; g.ev = (e) => g.st.evs.push(e); g.send = noop; return g;
}
const play = (at) => withClock(() => { const g = rig(), t0 = clock.now, T = t0 + 1500, d = { x: 0, y: 0 }, l = at.map((a) => T + a); g.st.G.balls = [mini(1, 0.4, T - 1000, 1000)]; while (clock.now < T + 700) { clock.step(1000 / 60); const t = clock.now; while (l.length && t >= l[0]) { l.shift(); g.swing('hit', d, t, t); } g.meet(d, t, t); g.suck(16); } const h = g.st.evs.filter((e) => e[0] === 'h'); assert.ok(h.length <= 1); return h[0] && { q: g.said[0][1], word: g.said[0][0], tp: Math.round(h[0][8] - T), mash: h[0][9] }; });
test('1回・あわてて 2回は 今まで どおり。おし直しで 時こくは 良く ならない。短い 間に 3回から 弱い 球', async () => {
  const one = await play([0]), early = await play([-300]), two = await play([-300, -40]), miss = await play([-700, -20]), bad = await play([-450, -200]), three = await play([-900, -600, -20]), many = await play([-1000, -760, -520, -280, -40]);
  assert.equal(one.q, 'just'); assert.equal(early.q, 'good'); assert.equal(two.q, 'good'); assert.ok(two.tp < -270, `${two.tp}`); assert.equal(miss.q, 'just'); assert.equal(bad.q, 'weak'); assert.equal(three.q, 'weak'); assert.equal(three.word, '押しすぎ…'); assert.ok(!many || many.q === 'weak');
});
test('決まりは サーバーも 同じ 計算: むだが MASH.n 回から 弱く、遠い 球に とどかない。技は 別', () => {
  const b = mini(1, 1.4, 0, 1000), t = 1000; assert.equal(touchOf(b, t, 1, -7).q, 'just'); assert.equal(touchOf(b, t, 1, -7, { mash: MASH.n - 1 }).q, 'just'); assert.equal(touchOf(b, t, 1, -7, { mash: MASH.n }).q, 'weak'); assert.ok(touchOf(b, t, 0, -7)); assert.equal(touchOf(b, t, 0, -7, { mash: MASH.n }), null); assert.equal(touchOf(b, t, 0, -7, { mash: 9, skill: true }).q, 'just');
});
test('ボス戦: ねらわない 連打だけでは、ふつうの 人より 勝てない', async () => {
  let mash = 0, home = 0; for (const seed of [1, 2, 3]) for (const skill of ['mash120', 'home']) { const r = await playTennis({ n: 3, mode: 'boss', star: 3, up: 40, down: 40, jit: 20, skill, seed, maxMin: 9, stay: true }); if (r.res[0]?.win || r.res[0]?.won === 1) skill === 'home' ? home++ : mash++; } assert.ok(mash < home, `連打 ${mash}勝・ふつう ${home}勝`);
});
test('4人が 同時に 合図へ ドロップ: おくれて 着いた 球は「読まれた」に ならない。後から 打った 物は 数える', async () => {
  let ok = 0; await playTennis({ n: 4, mode: 'boss', star: 1, seed: 4, stay: true, maxMin: 3, on: (k, q) => {
    const st = q.run.st, B = st.G?.boss; if (st.ph !== 'race' || !B?.sc || B.sc.k !== 'rally' || B.diz) return; const now = q.world.now(), drop = (t0, t) => { st.out = []; land(q.world, st, { id: 9000, by: 0, side: 1, kind: 'soft', pow: 0, fly: 1, aim: '', to: [B.x, 12], t0 }, t); return st.out.filter((e) => e[0] === 'T').map((e) => e[1]); };
    B.hp = B.max; B.sc.until = now + 9e4; B.back = now + 500; B.backAt = now + 9e5; B.trip = 0; B.softN = 0; B.wind = null; assert.ok(drop(now - 900, now)[0] > 0); for (const i of [1, 2, 3]) assert.deepEqual(drop(now - 900 + i * 150, now + i * 150), []); assert.equal(B.softN, 0); drop(now + 1500, now + 2400); assert.deepEqual(drop(now + 3000, now + 3900), [-1]); ok = 1; return false;
  } }); assert.ok(ok);
});
