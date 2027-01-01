// テニスの 球と 動き・表（計算だけ）: 球は かならず コートの 中・飛ぶ 時間・組 1 は さかさま・とどく 所と 時こく・しかけ・表が そろう
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGHTS, HEARTS, HP_N, BALLS, LEG_N, REST_N, RUN_N } from '../public/js/shared/data/tennis-boss.js';
import { COURTS, TENNIS_FORMS, TIMING, HALF, TENNIS_OPEN, REACH, LUNGE, NARROW, PULL } from '../public/js/shared/data/tennis.js';
import { shotOf } from '../public/js/shared/tennis-shot.js';
import { bossAt, reachBall } from '../public/js/shared/tennis-boss-ball.js';
import { ballAt, airAt, touchOf, pathAt, timingOf, reachOf, qualityOf, moveOf, shapeAt, bounceAt } from '../public/js/shared/tennis-ball.js';
import { playTennis } from './tennis-play.js';
import { svSpot, tossBall } from '../public/js/shared/tennis-serve.js';
import { FORMS } from '../public/js/shared/data/job-signs.js';
import { COURTS as ART, makeView } from '../public/js/client/render/tennis-court.js';
import { BOSSES } from '../public/js/client/render/tennis-boss.js';

const shots = function* () { for (const team of [0, 1]) for (const kind of ['hit', 'high', 'skill']) for (const form of kind === 'skill' ? Object.keys(TENNIS_FORMS) : ['']) for (const q of ['just', 'good', 'weak']) for (const ax of [-1, -0.4, 0, 0.7, 1]) for (const ay of [-1, 0, 1]) for (const [x, y] of [[-5, -11], [0, -8], [5, -1.5]]) for (const n of [0, 40, 90]) yield { h: { i: 0, team, x: team ? -x : x, y: team ? -y : y, t: 1000, kind, form, q, ax, ay }, n }; };
test('表: 技の 10種類・コートと ボスの 名前が 絵と 同じ・人数ごとの 数が そろう', () => {
  assert.deepEqual(Object.keys(TENNIS_FORMS).sort(), Object.keys(FORMS).sort()); assert.equal(COURTS.length, 5); assert.ok(TENNIS_OPEN >= 1 && TENNIS_OPEN <= 5);
  COURTS.forEach((c, i) => { assert.equal(c.star, i + 1); assert.equal(c.name, ART[i + 1].name); assert.equal(c.id, ART[i + 1].id); assert.equal(c.boss, BOSSES[i + 1].name); assert.equal(HEARTS[i].length, 5); const F = FIGHTS[i]; assert.ok(F.dur >= 800 && F.react >= 200 && F.reach < 2.6); for (const [k, w] of [...F.hits, ...F.half]) assert.ok(['high', 'curve', 'big', 'drop', 'fast', 'split'].includes(k) && w > 0, k); assert.ok(new Set([...F.hits, ...F.half].map((q) => q[0])).size >= 4); for (const k of F.env) assert.ok(['ice', 'wind', 'half'].includes(k)); });
  for (const l of [HP_N, BALLS, LEG_N, REST_N, RUN_N]) assert.equal(l.length, 5); for (const f of Object.values(TENNIS_FORMS)) assert.ok(f.line.length <= 30, f.line);
});
test('対戦の 球: かならず 相手の コートの 中に 落ちる。飛ぶ 時間は 0.6〜1.9秒（技の 球と 長い 打ち合いは 0.4秒まで）。組 1 から 見ても 同じ', () => {
  for (const { h, n } of shots()) {
    const b = shotOf(h, { id: 1, fast: 1.12, n, wind: [1.4, 0] }), S = h.team ? -1 : 1, d = b.t1 - b.t0; assert.equal(b.side, 1 - h.team); assert.ok(Math.abs(b.to[0]) <= HALF && b.to[1] * S > 2 && b.to[1] * S < 11, `${h.kind}${h.form} ${b.to}`); assert.ok(d >= (n || h.kind === 'skill' ? 400 : 570) && d <= 1900, `${d}`);
    let p = ballAt(b, b.t0); assert.ok(Math.hypot(p.x - b.from[0], p.y - b.from[1]) < 0.01); for (let t = b.t0; t < b.t1 + 1300; t += 16) { const q = ballAt(b, t); assert.ok(q.z >= 0 && Math.hypot(q.x - p.x, q.y - p.y) < 1.1, `とばない ${h.kind}${h.form} ${t - b.t0}`); p = q; } const e = ballAt(b, b.t1); assert.ok(Math.hypot(e.x - b.to[0], e.y - b.to[1]) < 0.01 && e.z > 0.5 && e.z < 1.6, '印の 上に 腰の 高さで'); assert.ok(bounceAt(b) < b.t1 && ballAt(b, bounceAt(b)).z < 0.05);
    if (!h.team) { const m = shotOf({ ...h, team: 1, x: -h.x, y: -h.y }, { id: 1, fast: 1.12, n, wind: [-1.4, 0] }); assert.deepEqual([m.to.map((v) => -v), m.t1, -m.curve || 0], [b.to.map((v) => v), b.t1, b.curve || 0]); }
    if (!h.team) { const B = shotOf(h, { id: 1, boss: true, n: n / 10, run: n }), e = B.to; assert.ok(B.side === 1 && Math.abs(e[0]) <= HALF && e[1] > 2 && e[1] < 11, `ボスへ ${h.kind}${h.form} ${e}`); assert.ok(B.t1 - B.t0 >= 400 && B.t1 - B.t0 <= 1900); assert.deepEqual(B, shotOf(h, { id: 1, boss: true, n: n / 10, run: n })); if (Math.abs(h.ax) > 0.9 && h.kind === 'hit') assert.ok(e[0] * h.ax > 1.5, '向けた 方へ'); }
  }
});
test('打つ 時こくと とどく 所', () => {
  const b = { t0: 100, t1: 1000, from: [0, 8, 1], to: [0, -8], h: 1 }; assert.deepEqual([-500, -300, -150, 0, 90, 200, 400, 500].map((d) => timingOf(b, 1000 + d)), [null, 'good', 'good', 'just', 'just', 'good', 'weak', null]);
  assert.deepEqual([0, REACH - 0.1, REACH + LUNGE - 0.1, REACH + LUNGE + 0.1].map((d) => reachOf(b, d, -8)), ['ok', 'ok', 'far', null]); assert.equal(qualityOf(b, 1000, 2.1, -8), 'weak', '飛びついた 球'); assert.ok(touchOf(b, 1000, 2.1, -8).far && !touchOf(b, 1000, 1, -8).far); assert.equal(qualityOf({ ...b, heavy: 1 }, 1000, 0, -8), 'weak', '重い 球'); assert.equal(qualityOf({ ...b, heavy: 1 }, 1000, 0, -8, { skill: true }), 'just'); assert.equal(qualityOf(b, 1200, 0, -8, { combo: 2 }), 'just'); assert.ok(TIMING.just < TIMING.good);
});
test('ネットの 近く: はずむ 前の 球を とれる（ボレー）。浮いた 球は スマッシュに なり、いちばん 速い。高い 球は 頭の 上を こえる。後ろでは はずんでから', () => {
  for (const team of [0, 1]) {
    const S = team ? -1 : 1, foe = (kind, q, extra = {}) => shotOf({ i: 1, team: 1 - team, x: 0, y: 8.6 * S, t: 1000, kind, q, ax: 0.2, ay: 0, ...extra }, { id: 1, fast: 1, n: 1 });
    const b = foe('hit', 'good'), y = -2.8 * S, a = airAt(b, y); assert.equal(a.how, 'volley'); assert.ok(a.t1 > b.t0 + 250 && a.t1 < bounceAt(b)); const c = touchOf(b, a.t1, a.x, y); assert.deepEqual([c.q, c.how, c.far], ['just', 'volley', false]); assert.equal(airAt(b, -8 * S), null); assert.equal(touchOf(b, b.t1, b.to[0], b.to[1]).how, 'ground');
    const v = shotOf({ i: 0, team, x: a.x, y, z: c.z, t: 2000, kind: 'hit', how: 'volley', q: 'good', ax: 1, ay: 0 }, { id: 2, fast: 1, n: 2 }); assert.ok(v.t1 - v.t0 < b.t1 - b.t0);
    const w = foe('hit', 'weak'), k = airAt(w, -3 * S); assert.equal(k?.how, 'smash', JSON.stringify(k)); const s = shotOf({ i: 0, team, x: k.x, y: -3 * S, z: k.z, t: 2000, kind: 'hit', how: 'smash', q: 'good', ax: 1, ay: 0 }, { id: 2, fast: 1, n: 2 }); assert.equal(s.kind, 'smash'); assert.equal(s.pow, 3); assert.ok(s.t1 - s.t0 < v.t1 - v.t0);
    const lob = foe('high', 'good'); assert.equal(airAt(lob, -2.5 * S), null, '頭の 上'); assert.equal(airAt(lob, -4.3 * S)?.how, 'smash', '下がれば とどく'); assert.equal(airAt({ ...b, heavy: 1 }, y), null);
  }
});
test('サーブ: 線の 後ろの 右か 左から、ななめ 向かいの 四角へ。ちょうどの 時が 速い。受ける 人は ななめ 向かい', () => {
  for (const team of [0, 1]) for (const s of [1, -1]) {
    const S = team ? -1 : 1, G = { sv: { i: 0, team, s, r: 1 }, teams: team ? [[1, 3], [0, 2]] : [[0, 2], [1, 3]] }, [x, y] = svSpot(G, 0), r = svSpot(G, 1); assert.ok(y * S < -11 && x * S * s > 0 && Math.abs(x) < 5); assert.ok(r[0] * S * s < 0 && r[1] * S > 6); assert.ok(Math.abs(svSpot(G, 2)[1]) < 4 && Math.abs(svSpot(G, 3)[1]) < 6); assert.equal(svSpot({ ...G, sv: null }, 0), null);
    let last = 0; for (const q of ['just', 'good', 'weak']) { for (const ax of [-1, 0, 1]) { const b = shotOf({ i: 0, team, x, y, z: 2.5, t: 1000, kind: 'hit', how: 'serve', q, ax, ay: 0 }, { id: 1, fast: 1, n: 0 }), p = ballAt(b, bounceAt(b)); assert.ok(p.x * S * s <= 0.05 && Math.abs(p.x) <= 5 && p.y * S > 0 && p.y * S <= 6, `四角 ${q} ${ax} ${p.x},${p.y}`); if (!ax) { assert.ok(b.t1 - b.t0 > last); last = b.t1 - b.t0; } } }
    const t = tossBall(5, { i: 0, team, x, y }, 1000); assert.equal(touchOf(t, 1100, x, y), null); assert.equal(touchOf(t, t.t1, x, y).q, 'just'); assert.equal(touchOf(t, 1300, x, y).q, 'weak'); assert.ok(ballAt(t, 1450).z > 3 && ballAt(t, 2300).z === 0);
  }
});
test('動き: コートの 外へは 出ない・ネットは こえない・せまい 時は 中へ もどる。しかけは なめらかに 出て 消える', () => {
  for (const team of [0, 1]) for (const d of [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -0.7, y: -0.7 }]) { const p = { x: 0, y: team ? 8 : -8, vx: 0, vy: 0 }; for (let k = 0; k < 400; k++) moveOf(p, d, 1 / 60, { team, fast: true, wind: [1, 0.4] }); assert.ok(Math.abs(p.x) <= HALF + 1.21 && (team ? p.y >= 0.9 : p.y <= -0.9) && Math.abs(p.y) < 12.5); moveOf(p, d, 1 / 60, { team, half: NARROW }); assert.ok(Math.abs(p.x) <= NARROW + 0.21); }
  const e = { k: 'half', t1: 5000, t2: 9000 }; assert.equal(shapeAt(null, 1).half, HALF); assert.equal(shapeAt(e, 3000).half, HALF); assert.equal(shapeAt(e, 7000).half, NARROW); assert.equal(shapeAt(e, 9900).half, HALF); for (let t = 4000, w = HALF; t < 10000; t += 16) { const h = shapeAt(e, t).half; assert.ok(Math.abs(h - w) < 0.06); w = h; } assert.deepEqual(shapeAt({ ...e, k: 'wind', d: [1, 0] }, 7000).wind, [1, 0]);
});
test('見え方: スマホの 縦・横・PC で、コートが ぜんぶ 画面の 中（ボタンの 上に かからない）', () => {
  for (const [w, h, safe] of [[390, 844, { top: 62, bottom: 176 }], [320, 568, { top: 62, bottom: 176 }], [844, 390, { top: 6, bottom: 4, left: 118, right: 132 }], [1280, 800, { top: 6, bottom: 40, left: 10, right: 10 }]]) for (const boss of [false, true]) { const V = makeView(w, h, { portrait: h > w, safe, boss }); for (const x of [-5, 5]) for (const y of [-11, 11]) { const [X, Y] = V.pt(x, y, 0); assert.ok(X >= (safe.left || 0) - 1 && X <= w - (safe.right || 0) + 1 && Y >= safe.top && Y <= h - safe.bottom + 1, `${w}×${h} ${x},${y} → ${X},${Y}`); } }
});
test('走りながら 打つ: 通り道の いちばん 近い 所で あたる・先に おしても よい・体が 吸いつく（1マス より 短く）。止まらずに 打つ 人（±120ミリ秒 ずれる）でも、間に合った 球の 9割より 多く 返る。おくれが あっても 取り消されない', async () => {
  const b = shotOf({ i: 1, team: 1, x: 0, y: 9, z: 1, t: 1000, kind: 'hit', how: 'ground', q: 'good', ax: 0, ay: 0 }, { id: 1, fast: 1, n: 0 }), g = pathAt(b, b.to[0] + 0.5, -7.2); assert.ok(g.t < b.t1 && g.t > bounceAt(b) && Math.abs(g.y + 7.2) < 0.3, 'はずんだ すぐ後の 球'); assert.equal(touchOf(b, g.t, b.to[0] + 0.5, -7.2).q, 'just');
  for (let x = -2.4; x <= 2.4; x += 0.2) for (let y = -11; y < -6; y += 0.4) { const c = touchOf(b, b.t1, b.to[0] + x, y); if (!c) continue; assert.ok(Math.hypot(c.to[0] - b.to[0] - x, c.to[1] - y) <= PULL + 0.02); assert.ok(Math.hypot(c.at[0] - c.to[0], c.at[1] - c.to[1]) <= 1.02); } assert.equal(touchOf(b, g.t, b.to[0] + 0.5, -7.2, { tp: g.t - 340 }).q, 'good'); assert.equal(touchOf(b, g.t, b.to[0] + 0.5, -7.2, { tp: g.t - 600 }), null);
  for (const up of [40, 200]) { let could = 0, hits = 0, no = 0, sent = 0; for (const seed of [1, 2]) { const r = await playTennis({ n: 2, mode: 'vs', up, down: up, jit: up / 5, skill: 'run', seed, maxMin: 1.5, stay: true }); for (const p of r.ps) { could += p.could?.size || 0; hits += p.hits?.size || 0; no += p.no; sent += p.sent; } } assert.ok(could > 40 && hits / could > 0.9, `${up}: ${hits}/${could}`); assert.ok(no / sent < 0.03, `取り消し ${no}/${sent}`); }
});
test('バックハンド: 体の 左に 来た 球・組 1でも 同じ。強さは フォアと 同じで、低く すべる', () => {
  for (const S of [1, -1]) {
    const team = S > 0 ? 0 : 1, b = shotOf({ i: 1, team: 1 - team, x: 0, y: 9 * S, z: 1, t: 1000, kind: 'hit', how: 'ground', q: 'good', ax: 0, ay: 0 }, { id: 1, fast: 1, n: 0 }), at = (dx) => touchOf(b, b.t1, b.to[0] + dx * S, b.to[1]); assert.equal(at(1.2).back, true, '球が 左'); assert.equal(at(-1.2).back, false, '球が 右'); assert.equal(at(1.2).q, at(-1.2).q);
    const h = { i: 0, team, x: 0, y: -8 * S, z: 1, t: 2000, kind: 'hit', how: 'ground', q: 'just', ax: 0.5, ay: 0 }, f = shotOf(h, { id: 2, n: 0 }), k = shotOf({ ...h, back: true }, { id: 2, n: 0 }); assert.deepEqual([k.to, k.pow], [f.to, f.pow]); assert.ok(k.h < f.h && k.t1 <= f.t1 && k.t1 > f.t1 - 40);
  }
});
test('ドロップショット: どこから 打っても、ネットを こえて、すぐ向こうで はずむ。後ろの 人には 遠く、弱い ドロップは 浮く。ボスへは 手前に 落ちる', () => {
  for (const team of [0, 1]) for (const x of [-4, 0, 4]) for (const y of [-11, -8, -5, -2]) for (const ax of [-1, 0, 1]) for (const q of ['just', 'good', 'weak']) {
    const S = team ? -1 : 1, h = { i: 0, team, x: x * S, y: y * S, z: 1, t: 1000, kind: 'soft', how: 'ground', q, ax, ay: 0 }, b = shotOf(h, { id: 1, fast: 1, n: 30 }), p = ballAt(b, bounceAt(b)); assert.equal(b.kind, 'soft'); assert.equal(b.pow, 0); assert.ok(p.z < 0.05 && p.y * S > 1 && p.y * S < (q === 'weak' ? 3.8 : 2.7) && Math.abs(p.x) < HALF, `${p.x},${p.y}`); assert.ok(b.to[1] * S < 4.8 && ballAt(b, b.t1 + 160).y * S < 6.5);
    for (let t = b.t0; t < b.t1; t += 4) { const o = ballAt(b, t); if (Math.abs(o.y) < 0.06) assert.ok(o.z > 0.95, `ネット ${y} ${q} ${o.z}`); } if (q !== 'weak') { assert.equal(touchOf(b, b.t1, 0, 9 * S), null); const X = ballAt(b, b.t0 + (b.t1 - b.t0) * 0.92).x; assert.ok(touchOf(b, b.t0 + (b.t1 - b.t0) * 0.92, X, 3 * S), '前に いる 人は 打ちこめる'); } const B = shotOf({ ...h, team: 0, x, y }, { id: 1, boss: true, n: 0 }), c = ballAt(B, bounceAt(B)); assert.ok(c.z < 0.1 && c.y > 1 && c.y < 4.2, `ボスへ ${c.y}`); }
});
test('ボスの 足: 時こくだけで 居場所が きまる（とばない）。遠いほど とどかない・おそいほど とどかない', () => {
  const mv = [[0, 1, 0, 9, 0, 9], [1000, 1600, 0, 9, 3, 8], [2000, 3500, 3, 8, 0, 9]]; let p = bossAt(mv, 0); for (let t = 0; t < 4000; t += 16) { const q = bossAt(mv, t); assert.ok(Math.hypot(q.x - p.x, q.y - p.y) < 0.12); p = q; } assert.deepEqual([bossAt(mv, 1600).x, bossAt(mv, 1800).go, bossAt(mv, 1300).go, bossAt(mv, 3600).x], [3, false, true, 0]);
  const L = { side: 4, fore: 6, rear: 4, reach: 2, long: 0.5 }, b = shotOf({ i: 0, team: 0, x: 0, y: -8, z: 1, t: 0, kind: 'hit', q: 'good', ax: 1, ay: 0 }, { id: 1, boss: true, n: 0 }), N = { ok: 0, far: 1, miss: 2 }; let was = 0; for (let x = 3; x > -5; x -= 0.25) { const k = N[reachBall(L, b, x, 9, 250).k]; assert.ok(k >= was, `${x}`); was = k; } assert.equal(was, 2); for (const x of [0, -2, -3]) assert.ok(N[reachBall({ ...L, side: 2 }, b, x, 9, 250).k] >= N[reachBall(L, b, x, 9, 250).k]); const q = reachBall(L, b, 0, 9, 250); assert.ok(q.t > bounceAt(b) - 60 && q.a <= q.t + 1);
});
