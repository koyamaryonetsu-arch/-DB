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
  let soft = 0, got = 0; const seen = new Map(); for (const seed of [1, 2, 3]) await playTennis({ n: 1, mode: 'vs', star: 1, seed, skill: 0.7, stay: true, maxMin: 4, on: (k, q) => { const G = q.run.st.G; if (!G) return; for (const b of G.balls) if (b.kind === 'soft' && !seen.has(`${seed}|${b.id}`)) { seen.set(`${seed}|${b.id}`, b.by); soft++; } else if (G.balls.length && b.n > 1 && seen.has(`${seed}|${b.id - 1}`) && b.kind !== 'soft' && !seen.has(`g${seed}|${b.id}`)) { seen.set(`g${seed}|${b.id}`, -1); got++; } } });
  const by = new Set(seen.values()); assert.ok(by.has(0) && by.has(10), '両方 使う'); assert.ok(soft > 4 && got > 0 && got < soft, `${got}/${soft}`);
});
test('ボタン: Y と V は ドロップ・X と RT と C は 技・A と B は 今まで どおり', () => {
  const was = Object.getOwnPropertyDescriptor(globalThis, 'navigator'), on = new Set(), g = new TennisGame({ input: { dir: { x: 0, y: 0 }, stack: [] } }), got = []; g.push = (k) => got.push(k); g.ui = { askBox: { hidden: true } }; g.hud = { dir: { x: 0, y: 0 } };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { getGamepads: () => [{ connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: on.has(i) })) }] } });
  try { for (const i of [0, 1, 2, 3, 7]) { on.add(i); g.read(); g.read(); on.clear(); g.read(); } } finally { if (was) Object.defineProperty(globalThis, 'navigator', was); else delete globalThis.navigator; } assert.deepEqual(got, ['hit', 'high', 'skill', 'soft', 'skill']);
});
