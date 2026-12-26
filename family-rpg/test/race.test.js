// レースの 乗り物の 表・コース・計算
import test from 'node:test';
import assert from 'node:assert/strict';
import { VEHICLES } from '../public/js/shared/data/vehicles.js';
import { TYPES, typeOf, raceRides, STORY_RIDES } from '../public/js/shared/data/race-rides.js';
import { COURSES } from '../public/js/shared/data/race.js';
import { buildTrack, newRacer, stepRacer, hitRacer, drive } from '../public/js/shared/race-phys.js';
import fs from 'node:fs';

const DT = 1 / 60;
function run(T, st, f, x = 0) { const r = newRacer({ st, x }); let t = 0; while (r.s < T.len && t < 300) { r.safe = 9; stepRacer(T, r, f(T, r), DT); t += DT; } return t; }
const mean = (T, st, f) => [-3, -1.5, 0, 1.5, 3].reduce((s, x) => s + run(T, st, f, x), 0) / 5;

test('どの 乗り物も 種類の 表に ある（書き忘れが ない）・強さの 合計は 同じ', () => {
  const src = fs.readFileSync(new URL('../public/js/shared/data/race-rides.js', import.meta.url), 'utf8');
  const ids = [...src.matchAll(/^ {2}\w+: '([^']+)',$/gm)].flatMap((m) => m[1].split(' '));
  assert.deepEqual([...Object.getOwnPropertyNames(VEHICLES), ...STORY_RIDES.map((r) => r.id)].filter((id) => !ids.includes(id)), []);
  assert.equal(new Set(ids).size, ids.length);
  for (const t of Object.values(TYPES)) assert.equal(t.v + t.a + t.t + t.w, 12);
});
test('持って いる 物だけ 選べる。1つも ない 人は 貸し馬車', () => {
  assert.deepEqual(raceRides({}).map((r) => [r.id, r.loan]), [['wagon', true]]);
  assert.deepEqual(raceRides({ vehicles: ['しらない'], flags: {} }).map((r) => r.loan), [true]);
  const l = raceRides({ vehicles: ['horse', 'c15_buddy_ride_ao'], vehicle: 'horse', wagon: true, flags: { c2_ship: true, c3_dragon: true } });
  assert.deepEqual(l.map((r) => r.id), ['horse', 'wagon', 'ship', 'sky_dragon', 'c15_buddy_ride_ao']);
  assert.ok(!l.some((r) => r.loan));
  assert.ok(raceRides({ flags: { c3_dragon: true, c5_wings: true } }).every((r) => r.id === 'star_dragon')); // 同じ 竜は 1つだけ
});
test('コースは 90〜125秒。うまい ブレーキは、ブレーキなしより はっきり 速い。★が 上がると 差が 広がる', () => {
  const gap = COURSES.map((c) => {
    const T = buildTrack(c), good = mean(T, TYPES.beast, (t, r) => drive(t, r, 1)), none = mean(T, TYPES.beast, (t, r) => ({ ...drive(t, r, 1), brake: false }));
    assert.ok(good > 90 && good < 125, `★${c.star} ${good}`); return none - good;
  });
  assert.ok(gap[0] > 3, `★1 ${gap[0]}`); assert.ok(gap[4] > 20 && gap[4] > gap[2] && gap[2] > gap[0], gap.join());
});
test('乗り物の 種類で 勝ち負けが きまらない（5コースの 合計で 2%の 中）', () => {
  const Ts = COURSES.map(buildTrack), sum = Object.entries(TYPES).map(([k, st]) => [k, Ts.reduce((s, T) => s + mean(T, st, (t, r) => drive(t, r, 0.85)), 0)]), m = sum.reduce((s, q) => s + q[1], 0) / sum.length;
  for (const [k, t] of sum) assert.ok(Math.abs(t / m - 1) < 0.02, `${k} ${(t / m - 1) * 100}%`);
  assert.equal(typeOf('horse'), 'horse');
});
test('じゃまは しっかり 効く。続けては 当たらない', () => {
  const T = buildTrack(COURSES[0]), r = newRacer({ v: 45, s: 100 });
  assert.ok(hitRacer(r)); for (let i = 0; i < 80; i++) stepRacer(T, r, { x: 0 }, DT);
  assert.ok(r.v < 8, String(r.v)); assert.equal(hitRacer(r), false);
  for (let i = 0; i < 260; i++) stepRacer(T, r, { x: 0 }, DT); assert.ok(hitRacer(r));
});
test('絵の 軽さ: おそい 機械は 自分で 下がり、もどって おそく ならない。30枚の 画面・一時の つまりでは、元の 細かさへ もどる', async () => {
  const { RaceView } = await import('../public/js/client/render/race-view.js');
  const run = (ms, sec = 60) => { const v = { q: 0, fit() {} }; let t = 0; while (t < sec * 1000) { t += Math.max(16.7, ms(v.q, t)); RaceView.prototype.pace.call(v, t, true); } return v.q; };
  assert.equal(run(() => 16.7), 0); assert.equal(run(() => 33.3), 0); assert.equal(run((q, t) => (t < 4000 ? 90 : 16.7)), 0);
  assert.equal(run((q) => [120, 90, 60, 45, 33][q], 6), 4); assert.equal(run((q) => [400, 330, 250, 180, 125][q]), 4); assert.ok(run((q) => [30, 24, 17, 16.7, 16.7][q]) >= 2);
});
