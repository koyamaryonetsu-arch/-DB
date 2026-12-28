// テニスの 技に つく、職業の 段の 効き目（data/job-tier.js）: 基本職は 前と 同じ・上級 大きく 速く・超級 ゲージが 残る・伝説と 幻 おまけ1つ
import test from 'node:test';
import assert from 'node:assert/strict';
import { JOB_SIGNS, jobSign } from '../public/js/shared/data/job-signs.js';
import { TIER_FX, tierOf, tierLines } from '../public/js/shared/data/job-tier.js';
import { TENNIS_FORMS } from '../public/js/shared/data/tennis.js';
import { DMG } from '../public/js/shared/data/tennis-boss.js';
import { shotOf } from '../public/js/shared/tennis-shot.js';
import { playTennis } from './tennis-play.js';

const pick = (form, t) => Object.keys(JOB_SIGNS).find((j) => jobSign(j).form === form && tierOf(j) === t);
test('球: 基本職は 前と 同じ。上の 段は 少し 速い（0.6秒より 早くは ならない）。画面と サーバーで 同じ', () => {
  const h = { i: 0, team: 0, x: 1, y: -8, t: 1000, kind: 'skill', ax: 1, ay: 0, q: 'just' }, c = { id: 1, fast: 1, n: 3 };
  for (const form of Object.keys(TENNIS_FORMS)) { const a = shotOf({ ...h, form }, c), b = shotOf({ ...h, form, up: 1 }, c), d = shotOf({ ...h, form, up: 1.15 }, c); assert.deepEqual(a, b); assert.deepEqual(a.to, d.to); assert.ok(d.t1 <= a.t1 && d.t1 - d.t0 > 600, `${form} ${d.t1 - d.t0}`); assert.deepEqual(shotOf({ ...h, form, up: 1.15 }, { ...c, boss: true }), shotOf({ ...h, form }, { ...c, boss: true })); }
  const w = shotOf({ ...h, form: 'sweep', up: 1.15 }, c), v = shotOf({ ...h, form: 'sweep' }, c); assert.ok(Math.abs(w.curve) > Math.abs(v.curve));
});
test('使った 後: ゲージ 0・0・3割・3割・3割。連打は 3回 → 4回。伝説と 幻は、対戦で 弱い 返しを 防ぐ 1回・ボス戦で ハート（1人 1回まで）', async () => {
  for (const mode of ['vs', 'boss']) for (let t = 0; t < 5; t++) {
    const job = pick('combo', t); assert.ok(job); let seen = 0, was = 0; const top = [];
    await playTennis({ n: 2, mode, seed: 5, skill: 1, jobs: [job, 'warrior'], stay: true, maxMin: 3, on: (k, q) => {
      const st = q.run.st, G = st.G; if (st.ph !== 'race' || !G) return; for (const b of G.balls) delete b.gold; const p = st.ps.get(0); if (G.boss) G.boss.hp = G.boss.max;
      if (was === 1 && p.gauge < 1) { seen++; top.push(p.gauge); assert.equal(p.combo, t ? 4 : 3, job); if (!G.boss) { assert.equal(p.ward, t > 2 ? 1 : 0); assert.equal(p.gave, 0); } if (seen === 3) return false; } if (seen < 3 && !p.combo) p.gauge = 1; was = p.gauge;
    } });
    assert.ok(seen >= 2, `${mode} ${job} ${seen}`); for (const g of top) assert.ok(Math.abs(g - TIER_FX[t].keep) < 1e-6, `${job} ${g}`);
  }
});
test('ボスを へらす 数: 上の 段は 1.25倍。ハートの おまけは 1人 1試合に 1回だけ', async () => {
  for (const t of [0, 1, 3]) { const job = pick('combo', t), hits = [], ups = []; let hp = 0, hearts = 0; await playTennis({ n: 2, mode: 'boss', seed: 9, skill: 1, jobs: [job, 'warrior'], stay: true, maxMin: 2, on: (k, q) => {
    const st = q.run.st, G = st.G, B = G?.boss; if (st.ph !== 'race' || !B) return; for (const b of G.balls) delete b.gold; const p = st.ps.get(0); if (hearts && B.hearts > hearts) ups.push(B.hearts - hearts); B.hmax = 15; B.hearts = hearts = Math.min(B.hearts, 10); if (!p.combo) p.gauge = 1;
    const d = hp && hp - B.hp; if (d > 0) hits.push(Math.round(d * 100) / 100); B.hp = hp = B.max * 0.95;
  } }); const base = TENNIS_FORMS.combo.dmg * TIER_FX[t].pow; assert.ok(hits.some((d) => [1, DMG.weak, DMG.open].some((k) => Math.abs(d - base * k) < 0.02)), `${job} ${hits.slice(0, 12)}`); assert.deepEqual(ups, t > 2 ? [1] : []); }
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
