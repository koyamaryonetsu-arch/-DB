// テニスの 球と 動き・表（計算だけ）: 球は かならず コートの 中・飛ぶ 時間・組 1 は さかさま・とどく 所と 時こく・しかけ・表が そろう
import test from 'node:test';
import assert from 'node:assert/strict';
import { COURTS, TENNIS_FORMS, TIMING, HALF, HEARTS, HP_N, BALLS, ballsOf, TENNIS_OPEN, REACH, LUNGE, NARROW } from '../public/js/shared/data/tennis.js';
import { shotOf } from '../public/js/shared/tennis-shot.js';
import { ballAt, touchOf, timingOf, reachOf, qualityOf, moveOf, shapeAt, bounceAt } from '../public/js/shared/tennis-ball.js';
import { FORMS } from '../public/js/shared/data/job-signs.js';
import { COURTS as ART, makeView } from '../public/js/client/render/tennis-court.js';
import { BOSSES } from '../public/js/client/render/tennis-boss.js';

const shots = function* () { for (const team of [0, 1]) for (const kind of ['hit', 'high', 'skill']) for (const form of kind === 'skill' ? Object.keys(TENNIS_FORMS) : ['']) for (const q of ['just', 'good', 'weak']) for (const ax of [-1, -0.4, 0, 0.7, 1]) for (const ay of [-1, 0, 1]) for (const [x, y] of [[-5, -11], [0, -8], [5, -1.5]]) for (const n of [0, 40, 90]) yield { h: { i: 0, team, x: team ? -x : x, y: team ? -y : y, t: 1000, kind, form, q, ax, ay }, n }; };
test('表: 技の 10種類・コートと ボスの 名前が 絵と 同じ・人数ごとの 数が そろう', () => {
  assert.deepEqual(Object.keys(TENNIS_FORMS).sort(), Object.keys(FORMS).sort()); assert.equal(COURTS.length, 5); assert.ok(TENNIS_OPEN >= 1 && TENNIS_OPEN <= 5);
  COURTS.forEach((c, i) => { assert.equal(c.star, i + 1); assert.equal(c.name, ART[i + 1].name); assert.equal(c.id, ART[i + 1].id); assert.equal(c.boss, BOSSES[i + 1].name); assert.equal(HEARTS[i].length, 5); assert.ok(c.b.dur >= 900 && c.b.wind >= 400); });
  assert.ok(HP_N.length === 5 && BALLS.length === 5); for (let s = 1; s <= 5; s++) for (let n = 2; n <= 5; n++) assert.ok(ballsOf(s, n) >= ballsOf(s, n - 1) && ballsOf(s, n) <= 5); for (const f of Object.values(TENNIS_FORMS)) assert.ok(f.line.length <= 30, f.line);
});
test('対戦の 球: かならず 相手の コートの 中に 落ちる。飛ぶ 時間は 0.6〜1.9秒（長い 打ち合いは 0.4秒まで）。組 1 から 見ても 同じ', () => {
  for (const { h, n } of shots()) {
    const b = shotOf(h, { id: 1, fast: 1.12, n, wind: [1.4, 0] }), S = h.team ? -1 : 1, d = b.t1 - b.t0; assert.equal(b.side, 1 - h.team); assert.ok(Math.abs(b.to[0]) <= HALF && b.to[1] * S > 2 && b.to[1] * S < 11, `${h.kind}${h.form} ${b.to}`); assert.ok(d >= (n ? 400 : 570) && d <= 1900, `${d}`);
    let p = ballAt(b, b.t0); assert.ok(Math.hypot(p.x - b.from[0], p.y - b.from[1]) < 0.01); for (let t = b.t0; t < b.t1 + 1300; t += 16) { const q = ballAt(b, t); assert.ok(q.z >= 0 && Math.hypot(q.x - p.x, q.y - p.y) < 1.1, `とばない ${h.kind}${h.form} ${t - b.t0}`); p = q; } const e = ballAt(b, b.t1); assert.ok(Math.hypot(e.x - b.to[0], e.y - b.to[1]) < 0.01 && e.z > 0.5 && e.z < 1.6, '印の 上に 腰の 高さで'); assert.ok(bounceAt(b) < b.t1 && ballAt(b, bounceAt(b)).z < 0.05);
    if (!h.team) { const m = shotOf({ ...h, team: 1, x: -h.x, y: -h.y }, { id: 1, fast: 1.12, n, wind: [-1.4, 0] }); assert.deepEqual([m.to.map((v) => -v), m.t1, -m.curve || 0], [b.to.map((v) => v), b.t1, b.curve || 0]); }
    const B = shotOf({ ...h, team: 0, x: -Math.abs(h.x), y: -Math.abs(h.y) }, { id: 1, boss: true, n: 0 }); assert.ok(B.fly && B.to[1] === 12 && Math.abs(B.to[0]) <= 3.9);
  }
});
test('打つ 時こくと とどく 所', () => {
  const b = { t0: 100, t1: 1000, from: [0, 8, 1], to: [0, -8], h: 1 }; assert.deepEqual([-500, -300, -150, 0, 90, 200, 400, 500].map((d) => timingOf(b, 1000 + d)), [null, 'weak', 'good', 'just', 'just', 'good', 'weak', null]);
  assert.deepEqual([0, REACH - 0.1, REACH + LUNGE - 0.1, REACH + LUNGE + 0.1].map((d) => reachOf(b, d, -8)), ['ok', 'ok', 'far', null]); assert.equal(qualityOf(b, 1000, 1.6, -8), 'weak', '飛びついた 球'); assert.ok(touchOf(b, 1000, 1.6, -8).far && !touchOf(b, 1000, 1, -8).far); assert.equal(qualityOf({ ...b, heavy: 1 }, 1000, 0, -8), 'weak', '重い 球'); assert.equal(qualityOf({ ...b, heavy: 1 }, 1000, 0, -8, { skill: true }), 'just'); assert.equal(qualityOf(b, 1200, 0, -8, { combo: 2 }), 'just'); assert.ok(TIMING.just < TIMING.good);
});
test('動き: コートの 外へは 出ない・ネットは こえない・せまい 時は 中へ もどる。しかけは なめらかに 出て 消える', () => {
  for (const team of [0, 1]) for (const d of [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -0.7, y: -0.7 }]) { const p = { x: 0, y: team ? 8 : -8, vx: 0, vy: 0 }; for (let k = 0; k < 400; k++) moveOf(p, d, 1 / 60, { team, fast: true, wind: [1, 0.4] }); assert.ok(Math.abs(p.x) <= HALF + 1.21 && (team ? p.y >= 0.9 : p.y <= -0.9) && Math.abs(p.y) < 12.5); moveOf(p, d, 1 / 60, { team, half: NARROW }); assert.ok(Math.abs(p.x) <= NARROW + 0.21); }
  const e = { k: 'half', t1: 5000, t2: 9000 }; assert.equal(shapeAt(null, 1).half, HALF); assert.equal(shapeAt(e, 3000).half, HALF); assert.equal(shapeAt(e, 7000).half, NARROW); assert.equal(shapeAt(e, 9900).half, HALF); for (let t = 4000, w = HALF; t < 10000; t += 16) { const h = shapeAt(e, t).half; assert.ok(Math.abs(h - w) < 0.06); w = h; } assert.deepEqual(shapeAt({ ...e, k: 'wind', d: [1, 0] }, 7000).wind, [1, 0]);
});
test('見え方: スマホの 縦・横・PC で、コートが ぜんぶ 画面の 中（ボタンの 上に かからない）', () => {
  for (const [w, h, safe] of [[390, 844, { top: 62, bottom: 176 }], [320, 568, { top: 62, bottom: 176 }], [844, 390, { top: 6, bottom: 4, left: 118, right: 132 }], [1280, 800, { top: 6, bottom: 40, left: 10, right: 10 }]]) for (const boss of [false, true]) { const V = makeView(w, h, { portrait: h > w, safe, boss }); for (const x of [-5, 5]) for (const y of [-11, 11]) { const [X, Y] = V.pt(x, y, 0); assert.ok(X >= (safe.left || 0) - 1 && X <= w - (safe.right || 0) + 1 && Y >= safe.top && Y <= h - safe.bottom + 1, `${w}×${h} ${x},${y} → ${X},${Y}`); } }
});
