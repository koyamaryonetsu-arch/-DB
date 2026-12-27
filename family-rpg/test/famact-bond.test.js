// 竜のとりでの 絆技（ボス戦だけ）: ゲージ・参加・一撃・止まらない（押さない人・前の 版の 画面・回線切れ・1人）・絵
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOND, bondPower } from '../public/js/shared/data/famact-skills.js';
import { JOB_SIGNS, FORMS } from '../public/js/shared/data/job-signs.js';
import { BOSS_HP } from '../public/js/shared/data/famact.js';
import { NEB, GAR } from '../public/js/shared/data/famact-high.js';
import { bossAt } from '../public/js/shared/famact-phys.js';
import { playSide, cutLine, comeBack } from './famact-play.js';

const ONE = Object.keys(FORMS).map((f) => Object.values(JOB_SIGNS).find((q) => q.form === f).job); // 形ごとに 1つの 職業
// ボスの 部屋へ とぶ → ゲージを 満タンに → 見る（fn(k, p, 部屋で 何コマめか) が false で おわり）
async function play(o, fn) {
  let k0 = 0; return playSide({ n: 2, seed: 5, up: 60, down: 60, jit: 20, skill: 0.6, again: false, maxMin: 3, ...o, on: async (k, p) => {
    const st = p.run.st; if (!st) return true;
    if (k === 60) for (const [i, q] of p.ps.entries()) { const z = q.g.st.L.starts.at(-1); q.g.warp(z.x + i, z.y, true); }
    if (st.ph !== 'boss' && !k0) return true; k0 ||= k; if (k === k0) { st.boss.hp = st.boss.max = 4000; for (const q of st.ps.values()) q.hp = q.max = 30; }
    return fn(k - k0, p, st);
  } });
}
const full = (st) => { st.bond.v = 100; st.out.z = true; };

test('力: 1人だけ 15％ 〜 全員 30％。人数で 不公平に ならない', () => {
  for (const n of [2, 3, 4, 5]) { assert.ok(Math.abs(bondPower([1], n) - 0.15) < 1e-9); assert.ok(Math.abs(bondPower(Array(n).fill(1), n) - 0.3) < 1e-9); }
  assert.ok(bondPower([1], 1) >= 0.15 && bondPower([1], 1) <= 0.3);
});
test('みんなが 押すと、すぐ 始まって 30％。その 間は だれも 当たらない・ボスは 止まる・ゲージは 0から', { timeout: 200000 }, async () => {
  for (const star of [1, 3, 4, 5]) for (const n of [1, 3]) {
    let hp = 0, hurt = 0, on = 0, end = 0, share = 0, xs = [], seen = 0;
    await play({ n, star }, (k, p, st) => {
      if (k < 200) { if (k === 100) for (const q of p.ps) q.g.ev(['Z']); assert.ok(!st.bond.on, 'たまる 前は 出ない'); return true; }
      if (k === 200) full(st);
      const q = st.bond.on; if (q && !on) { on = k; hurt = p.ps.reduce((a, b) => a + b.hurts, 0); }
      if (q) { const o = bossAt(st.boss.seg, p.world.now()); if (k > on + 8) { assert.equal(o.hurt.length, 0, `${star} ${st.boss.seg.m}`); xs.push(o.x); } if (p.ps.every((a) => a.g.st.bond.on)) seen++; }
      if (q?.go && !q.done) hp = st.boss.hp; if (q?.done && !share) share = (hp - st.boss.hp) / st.boss.max;
      if (on && !q && !end) { end = k; assert.equal(p.ps.reduce((a, b) => a + b.hurts, 0), hurt, '当たらない'); assert.ok(p.ps.every((a) => Math.abs(a.g.st.boss.hp - st.boss.hp) < 300)); assert.ok(st.bond.v < 60); return false; }
      return k < 1500;
    });
    assert.ok(end, `★${star} ${n}人 おわる`); assert.ok(share >= bondPower(Array(n).fill(1), n) - 0.09 && share <= 0.31, `★${star} ${n}人 ${share}`); assert.ok(seen > 60); assert.ok(Math.max(...xs) - Math.min(...xs) < 1.2, 'ボスは 止まる');
  }
});
test('押さない 人が いても 3秒で 始まる・前の 版の 画面の 人は 待たない・たおれて いる 人も 参加できる', { timeout: 200000 }, async () => {
  for (const mode of ['no', 'old', 'down']) {
    let t = 0, who = null, wait = 0;
    await play({ n: 3 }, (k, p, st) => {
      if (k === 1) for (const q of p.ps) q.useBond = false;
      if (k === 100) { if (mode === 'old') p.ps[2].g.ev(['V', 3]); if (mode === 'down') { const q = [...st.ps.values()][2]; q.hp = 0; q.down = p.world.now(); st.out.e.push(['d', q.i]); } full(st); }
      if (k === 130) p.ps[0].g.ev(['Z']); if (k === 145) p.ps[1].g.ev(['Z']); if (k === 150 && mode === 'down') p.ps[2].g.ev(['Z']);
      const q = st.bond.on; if (q && !t) t = q.t; if (q?.go && !who) { who = q.who.slice(); wait = q.go - t; } return !(who && !q) && k < 900;
    });
    assert.ok(who, mode); if (mode === 'no') { assert.equal(who.length, 2); assert.ok(wait >= BOND.join && wait < BOND.join + 400, `${wait}`); } else assert.ok(wait < 1500, `${mode} ${wait}`); if (mode === 'down') assert.equal(who.length, 3);
  }
});
test('絆技の とちゅうで 回線が 切れても・もどっても 続く。押した 人が 出て 行っても 終わる。とどめに なったら 勝ち', { timeout: 200000 }, async () => {
  let back = 0, ended = 0;
  await play({ n: 2 }, async (k, p, st) => {
    if (k === 60) full(st); if (st.bond.on?.go && !back) { back = k; cutLine(p, 0); } if (back && k === back + 40) { await comeBack(p, 0, { up: 40, down: 40, draw: true }); assert.ok(st.bond.on); }
    if (back && k > back + 60 && !st.bond.on) { ended ||= k; if (k === ended + 50) assert.ok(p.ps[0].g.st && !p.ps[0].g.st.bond.on); } return !(ended && k > ended + 60) && k < 1200;
  });
  assert.ok(ended);
  const r = await play({ n: 2 }, (k, p, st) => { if (k === 60) { full(st); for (const q of p.ps) { q.useBond = false; q.think = () => ({ dx: 0 }); q.arts = () => {}; } } if (k === 90) p.ps[0].g.ev(['Z']); if (st.bond.on) st.boss.hp = Math.min(st.boss.hp, 300); return true; });
  assert.ok(r.ok, '勝って おわる');
});
test('ゲージは 当てる・技・助けるで たまり、1回の ボス戦で 1回は 使える。技は 何回も 回る', { timeout: 200000 }, async () => {
  let bonds = 0, on = false; const r = await playSide({ n: 3, seed: 8, skill: 0.7, up: 40, down: 40, on: (k, p) => { const q = p.run.st?.bond?.on; if (q && !on) bonds++; on = !!q; } });
  assert.ok(r.ok && bonds >= 1 && bonds <= 4, `${bonds}`);
});
test('絆技が 当たると、光の玉の 人は 起きて、ほかの 人の ハートも 少し もどる（画面の 数も 同じ）', { timeout: 200000 }, async () => {
  let ok = false; await play({ n: 3 }, (k, p, st) => {
    const l = [...st.ps.values()]; if (k === 100) { l[2].hp = 0; l[2].down = p.world.now(); st.out.e.push(['d', l[2].i]); l[1].max = 4; l[1].hp = 1; st.out.e.push(['o', l[1].i, 1]); full(st); }
    if (k === 130) for (const q of p.ps) q.g.ev(['Z']); if (!st.bond.on?.done) return k < 900;
    assert.ok(l[2].hp >= 1 && !l[2].down); assert.equal(l[1].hp, 2); ok ||= k; if (k < ok + 20) return true; assert.equal(p.ps[1].g.st.hp, 2); assert.ok(!p.ps[2].g.st.down); return false;
  });
  assert.ok(ok);
});
test('ボスの 体力: 人数が 多いほど 多い・前より ずっと 少ない', () => {
  for (const l of [...BOSS_HP, NEB.hp, GAR.hp]) assert.ok(l.length === 5 && l.every((v, i) => !i || v > l[i - 1])); assert.ok(GAR.hp[4] < 10800 && BOSS_HP[2][4] < 8550);
});
test('絵: 全部の 形の 技が まざっても、1人でも 5人でも かける', { timeout: 200000 }, async () => {
  for (const jobs of [ONE.slice(0, 5), ONE.slice(5, 10), [ONE[3]]]) for (const star of [1, 4, 5]) { let done = 0; await play({ n: jobs.length, jobs, draw: true, star }, (k, p, st) => { if (k === 30) full(st); if (st.bond.on?.done) done++; return !(done && !st.bond.on) && k < 900; }); assert.ok(done, `${jobs} ${star}`); }
});
