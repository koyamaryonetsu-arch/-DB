// ドロップショットの 進み方: 続けて 使うと ボスも コンピューターも 前で 待つ（読まれる）。ボタン（キー V・コントローラー Y。技は C と X・RT）
import test from 'node:test';
import assert from 'node:assert/strict';
import { newBoss, incoming } from '../public/js/shared/world/tennis-boss.js';
import { FIGHTS } from '../public/js/shared/data/tennis-boss.js';
import { bossShot } from '../public/js/shared/tennis-boss-ball.js';
import { TennisGame } from '../public/js/client/tennis.js';
import { playTennis } from './tennis-play.js';

test('ボス: つぎつぎ ドロップを 使うと 前で 待つように なる。ふつうに 打てば 忘れる', () => {
  const ps = new Map([[0, { i: 0, id: 'a', job: 'warrior', x: 0, y: -7, team: 0 }]]), st = { ps, out: [], G: { star: 2, n: 1, t0: 0, balls: [], teams: [[0], []], env: null, ids: 0, boss: newBoss(2, 1) } }, B = st.G.boss, W = { rng: { next: () => 0.5 }, now: () => 0 }, go = (kind, t) => { B.jobs = []; incoming(W, st, bossShot({ i: 0, x: 0, y: -8, z: 1, t, kind, q: 'good', ax: 0.5, ay: 0 }, { id: ++st.G.ids, n: 1 }), t); return B.mv.at(-1)[5]; };
  const a = go('hit', 1000), b = go('soft', 4000), c = go('soft', 7000); assert.equal(a, FIGHTS[1].home); assert.ok(b < a && c < b, `${a} ${b} ${c}`); for (let i = 0; i < 6; i++) go('hit', 10000 + i * 3000); assert.equal(B.softN, 0); assert.equal(go('hit', 40000), a);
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
test('画面: ボスが 返せなかった 時だけ、体力が へって 一言が 出る。のばす・つんのめる 姿は 打つ 時こくに 合う', () => {
  const g = new TennisGame({ input: { dir: { x: 0, y: 0 }, stack: [] }, net: { send() {} } }), said = [], t = g.srv(), now = performance.now(), B = { hp: 5, max: 9, x: 0, y: 9, mv: [[0, 1, 0, 9, 0, 9]], act: [], diz: 0 }; g.snd = g.fx = () => {}; g.say = () => assert.fail('大きな 文字は 出ない'); g.hud = { judge: (s) => said.push(s) }; const my = { i: 0, team: 0 }; g.st = { my, me: 0, ps: new Map([[0, my]]), fx: [], G: { boss: B, balls: [{ id: 7, by: 0, kind: 'soft', from: [0, -8, 1], to: [0, 5], h: 3, t0: t - 1000, t1: t, curve: 0 }], teams: [[0], []] } };
  const act = (k) => [{ k, w: 'wind', a: t, t: t + 300, s: 1, rest: 760 }]; g.event(['m', B.mv, act('miss')], now); assert.equal(B.hp, 5); assert.equal(said.length, 0); assert.equal(g.bossPose(t + 320, now).pose, 'miss'); g.event(['m', B.mv, act('far')], now); assert.equal(g.bossPose(t + 320, now).pose, 'stretch'); g.event(['m', B.mv, []], now); g.event(['d', 4, 1, 7, 'soft', 0], now); assert.equal(B.hp, 4); assert.equal(said.at(-1), '決まった！');
});
test('1球おきの ドロップも、何回か 続けると 読まれる（普通の 球 1つでは、わすれきらない）', async () => {
  let max = 0; await playTennis({ n: 1, mode: 'vs', star: 1, up: 40, down: 40, skill: 'home', seed: 3, stay: true, maxMin: 6, drop: 'alt', on: (k, q) => { max = Math.max(max, q.run.st.G?.soft?.[0] || 0); } }); assert.ok(max >= 1.8, `${max}`);
});
