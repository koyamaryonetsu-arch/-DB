// レース（家族ダンジョンの 3つ目）を 本物の 世界で 通す: 1レース・3レースの 点・ボス・おくれ・切れて もどる・えらぶ 人が 切れる・持ち物に さわらない
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../public/js/shared/maps/index.js';
import { POINTS, RACE_MAPS, RACERS, RIVALS, planOf } from '../public/js/shared/data/race.js';
import { RACE_FORMS, entsOf, entHits, entAt } from '../public/js/shared/data/race-skills.js';
import { BOSSES, WIND, bossEnts, tailHits } from '../public/js/shared/data/race-boss.js';
import { FORMS } from '../public/js/shared/data/job-signs.js';
import { FD_LOBBY, clearedOf, bestOf, fdOf } from '../public/js/shared/data/family-dungeon.js';
import { screenOld } from '../public/js/shared/screen-maps.js';
import { playRace, withClock, cutLine, comeBack } from './race-play.js';

const D = fdOf('race'), kept = (c) => JSON.stringify([c.items, c.equip, c.gold, c.level, c.exp, c.flags, c.partyKeys, c.companions, c.job]);

test('技の 10種類が そろう。使った 人には 当たらない。とんで いれば 地面の 技は 当たらない', () => {
  assert.deepEqual(Object.keys(RACE_FORMS).sort(), [...(Array.isArray(FORMS) ? FORMS : Object.keys(FORMS))].sort());
  for (const form of Object.keys(RACE_FORMS)) for (const foes of [[], [[1, 120, 2], [2, 150, -3]]]) for (const e of entsOf({ i: 0, n: 1, form, t: 1000, s: 100, x: 0, v: 40, foes }, 7)) {
    assert.ok(e.t1 > e.t0 && e.t0 >= 1000); const p = entAt(e, e.t0), r = { s: p.s, x: p.x, y: 0 };
    assert.ok(!entHits(e, e.t0, 0, r)); if (e.k !== 'hold') assert.ok(entHits(e, e.t0, 5, r), form); if (['trap', 'sky', 'ring'].includes(e.k)) assert.ok(!entHits(e, e.t0, 5, { ...r, y: 2 }));
  }
});
test('ボスの 技: 前ぶれの 間は 当たらない。横の どこかに かならず 逃げ道が ある', () => {
  BOSSES.forEach((B, i) => { for (const act of B.acts) for (let q = 0; q < 6; q++) {
    const w = [8, 7.4, 7, 6.4, 5.6][i], l = bossEnts(i + 1, act, 1, 1000, { s: 300, x: 0, v: 36 }, w, [[270, 1, 40]], q / 6), s = 262;
    for (const e of l) assert.ok(e.t0 - 1000 >= WIND[act] - 1, `${B.id} ${act}`);
    for (let t = 1000; t < 6500; t += 50) { const on = l.filter((e) => t >= e.t0 && t <= e.t1); if (!on.length) continue; for (const at of [s, 290, 320]) { let free = false; for (let x = -w; x <= w; x += 0.4) if (!on.some((e) => (e.k === 'tail' ? tailHits(e, t, { s: at, x, y: 0 }) : entHits(e, t, 0, { s: at, x, y: 0 })))) free = true; assert.ok(free, `${B.id} ${act} ${t}`); } }
  } });
});
test('3レース: おくれ（片道 0.12〜0.18秒）が あっても 走り切り、点が たまり、勝つと 記録が つく。持ち物は 変わらない', async () => {
  const before = []; const p = await playRace({ n: 3, star: 2, races: 3, up: 120, down: 120, jit: 60, seed: 1, skill: 0.7, maxMin: 10, on: (k, play) => { if (!k) before.push(...play.bots.map((b) => kept(b.s.char))); } });
  assert.deepEqual(p.res.length, 3); assert.deepEqual(p.st.plan, planOf(2, 3)); const sum = new Map();
  for (const r of p.res) { assert.equal(r.l.length, RACERS); r.l.forEach(([i, done, pts, add], k) => { assert.equal(add, POINTS[k]); sum.set(i, (sum.get(i) || 0) + add); assert.equal(pts, sum.get(i)); }); }
  const won = Math.max(0, ...p.res.filter((r) => r.win).map((r) => r.star)); for (const b of p.bots) { assert.equal(clearedOf(b.s.char, D), won ? Math.max(1, won) : 1); assert.ok(bestOf(b.s.char, D, 2) > 90); }
  p.bots.forEach((b, i) => assert.equal(kept(b.s.char), before[i])); for (const q of p.ps) { assert.ok(q.jump < 1.7, `自分の 絵は とばない ${q.jump}`); assert.ok(q.other < 4, `ほかの 人も なめらか ${q.other}`); assert.ok(q.bytes / p.sec < 2000 && q.gotBytes / p.sec < 7000); }
  assert.ok(p.bots.every((b) => (won ? b.s.map.startsWith('famdun_hall') : b.s.map === FD_LOBBY)));
});
test('走って いる 間に 切れた 人: かわりに 走って もらい、もどると 続きから。だれも 待たない', () => withClock(async () => {
  let cut = 0, back = 0, at = 0, s0 = 0; const p = await playRace({ n: 2, star: 1, seed: 5, skill: 0.7, up: 60, down: 60, jit: 30, stay: true, on: async (k, play) => {
    const st = play.run.st; if (st.ph !== 'race') return; const q = st.ps.get(1);
    if (!cut && q.r.s > 900) { cut = k; s0 = q.r.s; cutLine(play, 1); } else if (cut && !back && k === cut + 60 * 12) { at = q.r.s; assert.ok(at - s0 > 250, `かわりに 走る ${at - s0}`); back = k; await comeBack(play, 1, { up: 60, down: 60 }); } else if (back && k === back + 120) { const r = play.ps[1].g.st?.r; assert.ok(r, '走りの 続き'); assert.ok(r.s > at - 5 && Math.abs(r.s - q.r.s) < 40, `${r.s} ${q.r.s} ${at}`); }
  } });
  assert.ok(back); assert.equal(p.res.length, 1); assert.ok(p.res[0].l.filter((q) => q[0] < 2).every((q) => q[1] > 0), '2人とも ゴール');
}));
test('えらぶ 人が 切れても、つぎの 人が えらべる・進める（えらぶ 所・乗り物・結果）', () => withClock(async () => {
  for (const ph of ['menu', 'ride', 'result']) {
    let cut = 0; const p = await playRace({ n: 2, star: 1, seed: 8, skill: 0.6, maxMin: 5, on: (k, play) => { const st = play.run.st; if (st && !cut && st.ph === ph) { cut = k; cutLine(play, 0); } } });
    assert.ok(cut, ph); assert.equal(p.st.host, 1, ph); assert.ok(p.ok || p.bots[1].s.map === FD_LOBBY, `${ph} の あとも さいごまで`); assert.equal(p.res.length, 1);
  }
}));
test('ボス: だれか 1人でも 抜いて ゴールすれば 全員 クリア。負けた だけなら ★は つかない', async () => {
  let win = null, lose = null; for (let seed = 1; seed < 14 && !(win && lose); seed++) { const p = await playRace({ n: 2, mode: 'boss', star: 1, seed, skill: seed % 2 ? 1 : 0, jobs: ['mage', 'warrior'] }); if (p.res[0].win) win ||= p; else lose ||= p; }
  assert.ok(win && lose); for (const b of win.bots) { assert.equal(clearedOf(b.s.char, D), 1); assert.ok(b.s.map.startsWith('famdun_hall')); } for (const b of lose.bots) { assert.equal(clearedOf(b.s.char, D), 0); assert.equal(b.s.map, FD_LOBBY); } assert.equal(win.res[0].l.length, 2); assert.equal(win.res[0].by, win.res[0].l[0][0], '名前が 出るのは、先に 抜いた 人');
});
test('古い 画面の 人は 入れない。相手役は 人数の 分だけ いる', () => {
  const old = { web: true, maps: 99, fd: true, fdSide: true }; for (const id of RACE_MAPS) { assert.ok(MAPS[id].famOnly); assert.ok(screenOld({ conn: old }, id)); assert.ok(!screenOld({ conn: { ...old, fdRace: true } }, id)); } assert.ok(RIVALS.length >= RACERS - 2);
});
test('ボタンを 荒く 押す 人（初めての 腕前）でも、★1〜5 ぜんぶ 走り切れる。大きく おくれても 締めきりの 前', async () => {
  for (let star = 1; star <= 5; star++) { const p = await playRace({ n: 2, star, skill: 0, seed: 40 + star, stay: true }); for (const q of p.res[0].l.filter((x) => x[0] < 2)) { assert.ok(q[1] > 0, `★${star} ゴール`); assert.ok(q[1] < 190000, `★${star} ${q[1]}`); } }
});
