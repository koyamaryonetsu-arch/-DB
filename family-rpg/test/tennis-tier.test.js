// テニスの 技に つく、職業の 段の 効き目（data/job-tier.js）: 基本職は 前と 同じ・上級 大きく 速く・超級 ゲージが 残る・伝説と 幻 おまけ1つ
import test from 'node:test';
import assert from 'node:assert/strict';
import { JOB_SIGNS, jobSign } from '../public/js/shared/data/job-signs.js';
import { TIER_FX, tierOf, tierLines } from '../public/js/shared/data/job-tier.js';
import { TENNIS_FORMS } from '../public/js/shared/data/tennis.js';
import { TO_BOSS } from '../public/js/shared/data/tennis-boss.js';
import { newBoss, land } from '../public/js/shared/world/tennis-boss.js';
import { shotOf } from '../public/js/shared/tennis-shot.js';
import { playTennis } from './tennis-play.js';

const pick = (form, t) => Object.keys(JOB_SIGNS).find((j) => jobSign(j).form === form && tierOf(j) === t);
test('球: 基本職は 前と 同じ。上の 段は 少し 速い（0.4秒より 早くは ならない）。画面と サーバーで 同じ', () => {
  const h = { i: 0, team: 0, x: 1, y: -8, t: 1000, kind: 'skill', ax: 1, ay: 0, q: 'just' }, c = { id: 1, fast: 1, n: 3 };
  for (const form of Object.keys(TENNIS_FORMS)) { const a = shotOf({ ...h, form }, c), b = shotOf({ ...h, form, up: 1 }, c), d = shotOf({ ...h, form, up: 1.15 }, c); assert.deepEqual(a, b); assert.deepEqual(a.to, d.to); assert.ok(d.t1 <= a.t1 && d.t1 - d.t0 > 400, `${form} ${d.t1 - d.t0}`); { const B = { ...c, boss: true }, u = shotOf({ ...h, form, up: 1.15 }, B), v = shotOf({ ...h, form }, B), w = form in TO_BOSS.form; assert.deepEqual(u.to, v.to); assert.ok(w ? u.t1 < v.t1 && u.t1 - u.t0 > (v.t1 - v.t0) * 0.9 : u.t1 <= v.t1, `ボスへ ${form}`); } }
  const w = shotOf({ ...h, form: 'sweep', up: 1.15 }, c), v = shotOf({ ...h, form: 'sweep' }, c); assert.ok(Math.abs(w.curve) > Math.abs(v.curve));
});
test('使った 後: ゲージ 0・0・3割・3割・3割。連打は 3回 → 4回。伝説と 幻は、対戦で 弱い 返しを 防ぐ 1回・ボス戦で ハート', async () => {
  for (const mode of ['vs', 'boss']) for (let t = 0; t < 5; t++) {
    const job = pick('combo', t); assert.ok(job); let seen = 0, was = 0; const top = [];
    await playTennis({ n: 2, mode, seed: 5, skill: 1, jobs: [job, 'warrior'], stay: true, maxMin: 3, on: (k, q) => {
      const st = q.run.st, G = st.G; if (st.ph !== 'race' || !G) return; for (const b of G.balls) delete b.gold; const p = st.ps.get(0); if (G.boss) G.boss.hp = G.boss.max;
      if (was === 1 && p.gauge < 1) { seen++; top.push(p.gauge); assert.equal(p.combo, t ? 4 : 3, job); if (!G.boss) { assert.equal(p.ward, t > 2 ? 1 : 0); } if (seen === 3) return false; } if (seen < 3 && !p.combo) p.gauge = 1; was = p.gauge;
    } });
    assert.ok(seen >= 2, `${mode} ${job} ${seen}`); for (const g of top) assert.ok(Math.abs(g - TIER_FX[t].keep) < 1e-6, `${job} ${g}`);
  }
});
test('ボスへ 決まった 技: 上の 段は 少し 多く へる。ハートの おまけは 1試合に 1回だけ', async () => {
  const d = [0, 1, 3].map((t) => { const job = pick('combo', t), st = { ps: new Map([[0, { i: 0, id: 'a', job, form: 'combo', x: 0, y: -7, team: 0 }]]), out: [], G: { star: 1, n: 1, t0: 0, balls: [], teams: [[0], []], env: null, boss: newBoss(1, 1) } }; land({ rng: { next: () => 0.5 } }, st, { id: 1, by: 0, pow: 3, kind: 'skill', form: 'combo', to: [0, 9] }, 1000); return st.G.boss.max - st.G.boss.hp; }); assert.ok(d[0] >= 1 && d[1] > d[0] && d[2] >= d[1] && d[2] < 1.8, d.join());
  for (const t of [1, 3]) { const job = pick('combo', t), ups = []; let hearts = 0; await playTennis({ n: 2, mode: 'boss', seed: 9, skill: 1, jobs: [job, job], stay: true, maxMin: 2, on: (k, q) => {
    const st = q.run.st, G = st.G, B = G?.boss; if (st.ph !== 'race' || !B) return; for (const b of G.balls) delete b.gold; if (hearts && B.hearts > hearts) ups.push(B.hearts - hearts); B.hmax = 15; B.hearts = hearts = Math.min(B.hearts, 10); B.hp = B.max * 0.95; for (const p of st.ps.values()) if (!p.combo) p.gauge = 1;
  } }); assert.deepEqual(ups, t > 2 ? [1] : []); }
});
test('選ぶ 窓の 説明: 段の 数だけ 出る。力の ない 形は 言いかえる', () => {
  for (let t = 0; t < 4; t++) assert.equal(tierLines('tennis', pick('combo', t), 'combo').length, t); assert.match(tierLines('tennis', pick('combo', 1), 'combo')[0], /4回/); assert.doesNotMatch(tierLines('tennis', pick('rush', 1), 'rush')[0], /4回/);
});
test('弱い 返しを 防ぐ: 1回で 使い切り、ふつうの 強さの 球に。画面にも 知らせが 出る', async () => {
  let used = 0, told = 0; for (let seed = 1; seed < 12 && !(used > 1 && told > 0); seed++) { let was = 0; await playTennis({ n: 2, mode: 'vs', seed, skill: 0, stay: true, maxMin: 8, on: (k, q) => {
    const st = q.run.st, G = st.G; if (st.ph !== 'race' || !G) return; const p = st.ps.get(0); q.ps[0].g.hud.judge = (t) => { if (t === '弱い返しを防いだ！') told++; };
    if (was && !p.ward) { used++; const b = G.balls.find((o) => o.by === 0); assert.ok(!b || b.pow === 1, `${b?.pow}`); } if (used > 2) return told > 0 ? false : undefined; p.ward = was = 1;
  } }); } assert.ok(used > 1 && told > 0, `${used} ${told}`);
});
