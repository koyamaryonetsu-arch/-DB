// ドロップショットの 進み方: ボスが 下がった 時に 落とすと くずれて、次の 1球が よく 効く・続けて 使うと 読まれる。ボタン（キー V・コントローラー Y。技は C と X・RT）
import test from 'node:test';
import assert from 'node:assert/strict';
import { land } from '../public/js/shared/world/tennis-boss.js';
import { TRIP } from '../public/js/shared/data/tennis-boss.js';
import { TennisGame } from '../public/js/client/tennis.js';
import { playTennis } from './tennis-play.js';

test('ボス: 下がった 時の ドロップで くずれる → 次の 1球だけ よく 効く。続けると 読まれて 速い 球。ふつうに 打てば 忘れる', async () => {
  let ok = 0; await playTennis({ n: 2, mode: 'boss', star: 1, seed: 4, stay: true, maxMin: 3, on: (k, q) => {
    const st = q.run.st, G = st.G, B = G?.boss; if (st.ph !== 'race' || !B?.sc || B.sc.k !== 'rally' || B.diz) return; const now = q.world.now(), ball = (o) => ({ id: 9000 + Math.floor(now % 900), by: 0, side: 1, kind: 'hit', pow: 1, fly: 1, aim: '', to: [B.x, 12], ...o }), hit = (o) => { const h = B.hp; st.out = []; land(q.world, st, ball(o), now); return [Math.round((h - B.hp) * 100) / 100, st.out.filter((e) => e[0] === 'T')]; };
    B.hp = B.max; B.sc.until = now + 9000; B.back = now + 500; B.backAt = now + 9e5; B.trip = 0; B.softN = 0; B.wind = null; const [d0, e0] = hit({ kind: 'soft', pow: 0 }); assert.equal(e0.length, 1); assert.ok(e0[0][1] > now && B.back === 0 && B.easy); assert.ok(d0 < 1);
    const [d1] = hit({}), [d2] = hit({}); assert.ok(Math.abs(d1 / d2 - TRIP.dmg) < 0.02, `${d1} ${d2}`); B.softN = 0; B.q = []; assert.equal(hit({ kind: 'soft', pow: 0 })[1].length, 0, '1回目は まだ'); assert.deepEqual(hit({ kind: 'soft', pow: 0 })[1], [['T', -1]]); assert.equal(B.read, 1); hit({}); hit({}); hit({}); hit({}); assert.equal(B.softN, 0); ok = 1; return false;
  } }); assert.ok(ok);
});
test('試合: 人も コンピューターも ドロップを 使う。落とした 球も 返せる', async () => {
  let soft = 0, got = 0; const seen = new Map(); for (const seed of [1, 2, 3, 4, 5]) await playTennis({ n: 1, mode: 'vs', star: 1, seed, skill: 0.7, stay: true, maxMin: 4, on: (k, q) => { const G = q.run.st.G; if (!G) return; for (const b of G.balls) if (b.kind === 'soft' && !seen.has(`${seed}|${b.id}`)) { seen.set(`${seed}|${b.id}`, b.by); soft++; } else if (G.balls.length && b.n > 1 && seen.has(`${seed}|${b.id - 1}`) && b.kind !== 'soft' && !seen.has(`g${seed}|${b.id}`)) { seen.set(`g${seed}|${b.id}`, -1); got++; } } });
  const by = new Set(seen.values()); assert.ok(by.has(0) && by.has(10), '両方 使う'); assert.ok(soft > 4 && got > 0 && got <= soft, `${got}/${soft}`);
});
test('ボタン: Y と V は ドロップ・X と RT と C は 技・A と B は 今まで どおり', () => {
  const was = Object.getOwnPropertyDescriptor(globalThis, 'navigator'), on = new Set(), g = new TennisGame({ input: { dir: { x: 0, y: 0 }, stack: [] } }), got = []; g.push = (k) => got.push(k); g.ui = { askBox: { hidden: true } }; g.hud = { dir: { x: 0, y: 0 } };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { getGamepads: () => [{ connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: on.has(i) })) }] } });
  try { for (const i of [0, 1, 2, 3, 7]) { on.add(i); g.read(); g.read(); on.clear(); g.read(); } } finally { if (was) Object.defineProperty(globalThis, 'navigator', was); else delete globalThis.navigator; } assert.deepEqual(got, ['hit', 'high', 'skill', 'soft', 'skill']);
});
test('コンピューターは 続けた ドロップを 読む: 点を またいで 数え、普通の 球を はさむと わすれる。ドロップだけでは 得に ならない', async () => {
  const back = [0, 0]; let max = 0, reset = 0, win = 0; for (const seed of [1, 2, 3, 4, 5, 6]) { let last = null, sc = '', seen = 0; const r = await playTennis({ n: 1, mode: 'vs', star: 1 + (seed % 3) * 2, up: 40, down: 40, skill: 'home', seed, stay: true, maxMin: 7, drop: 'only', on: (k, q) => {
    const G = q.run.st.G; if (!G || q.run.st.ph !== 'race') return; const b = G.balls.find((o) => o.kind !== 'toss' && o.kind !== 'serve'), key = G.score.join(), n = G.soft?.[0] || 0; max = Math.max(max, n); if (last && key !== sc) { back[1]++; last = null; } else if (b && last !== null && b.id !== last && b.by !== 0) { back[0]++; last = null; } sc = key;
    if (b && b.by === 0 && b.id !== seen) { seen = b.id; if (b.kind === 'soft' && n >= 3) last = b.id; } } }); if (r.res[0]?.score[0] > r.res[0]?.score[1]) win++; }
  { let was = 0, seen = 0; await playTennis({ n: 1, mode: 'vs', star: 1, skill: 'home', seed: 3, stay: true, maxMin: 4, drop: 'mix', on: (k, q) => { const G = q.run.st.G, b = G?.balls.find((o) => o.by === 0 && o.kind !== 'toss'); if (!b || b.id === seen) return; seen = b.id; const n = G.soft?.[0] || 0; if (b.kind !== 'soft' && b.kind !== 'serve' && was) { assert.ok(n < was); reset++; } was = n; } }); }
  assert.ok(max >= 3 && reset > 0, `${max} ${reset}`); assert.ok(back[0] / (back[0] + back[1]) > 0.68, `返した ${back}`); assert.ok(win < 6, `${win}勝`);
});
test('画面: くずれた 後の 1球で「大きく効いた！」が 出て、すぐ 元の 構えに もどる', () => {
  const g = new TennisGame({ input: { dir: { x: 0, y: 0 }, stack: [] }, net: { send() {} } }), said = [], B = { hp: 50, max: 78, x: 0, nx: 0, back: 1, sc: null }; g.off = g.want = 0; g.snd = g.fx = g.num = () => {}; g.say = (t) => said.push(t); g.hud = { judge: () => {} }; const my = { i: 0, team: 0 }; g.st = { my, me: 0, ps: new Map([[0, my]]), G: { boss: B, balls: [{ id: 7, by: 0, to: [0, 12], fly: 1 }], on: [[0], []] } };
  const now = performance.now(), t = g.srv(); g.event(['T', t + 5000], now); assert.deepEqual([said.at(-1), B.back], ['ボスがくずれた！', 0]); assert.equal(g.bossPose(t, now).pose, 'dizzy'); g.event(['d', 45, 5, 7, 'trip'], now + 300); assert.equal(said.at(-1), '大きく効いた！'); assert.equal(B.trip, 0); assert.equal(B.hp, 45); assert.equal(g.bossPose(t + 1000, now + 1000).pose, 'idle');
  g.event(['d', 40, 5, 7, 'one'], now + 2000); assert.equal(said.at(-1), '決まった！');
});
test('4人が 同時に 合図へ ドロップ: おくれて 着いた 球は「読まれた」に ならない。後から 打った 物は 数える', async () => {
  let ok = 0; await playTennis({ n: 4, mode: 'boss', star: 1, seed: 4, stay: true, maxMin: 3, on: (k, q) => {
    const st = q.run.st, B = st.G?.boss; if (st.ph !== 'race' || !B?.sc || B.sc.k !== 'rally' || B.diz) return; const now = q.world.now(), drop = (t0, t) => { st.out = []; land(q.world, st, { id: 9000, by: 0, side: 1, kind: 'soft', pow: 0, fly: 1, aim: '', to: [B.x, 12], t0 }, t); return st.out.filter((e) => e[0] === 'T').map((e) => e[1]); };
    B.hp = B.max; B.sc.until = now + 9e4; B.back = now + 500; B.backAt = now + 9e5; B.trip = 0; B.softN = 0; B.wind = null; assert.ok(drop(now - 900, now)[0] > 0); for (const i of [1, 2, 3]) assert.deepEqual(drop(now - 900 + i * 150, now + i * 150), []); assert.equal(B.softN, 0); drop(now + 1500, now + 2400); assert.deepEqual(drop(now + 3000, now + 3900), [-1]); ok = 1; return false;
  } }); assert.ok(ok);
});
test('1球おきの ドロップも、何回か 続けると 読まれる（普通の 球 1つでは、わすれきらない）', async () => {
  let max = 0; await playTennis({ n: 1, mode: 'vs', star: 1, up: 40, down: 40, skill: 'home', seed: 3, stay: true, maxMin: 6, drop: 'alt', on: (k, q) => { max = Math.max(max, q.run.st.G?.soft?.[0] || 0); } }); assert.ok(max >= 1.8, `${max}`);
});
