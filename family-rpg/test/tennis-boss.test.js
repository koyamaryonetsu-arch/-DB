// テニスの ボス戦（data/tennis-boss.js・world/tennis-boss.js・tennis-boss-ball.js）: ボスが 返せなかった 球だけが 効く・ボスごとの 弱い 所・打ち合いが 続くほど 速い・重い 球・金の 球
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGHTS, DMG, PUSH, HEARTS, HP_N, BALLS, DIZZY_AT } from '../public/js/shared/data/tennis-boss.js';
import { FIRE_AT, GOLD } from '../public/js/shared/data/tennis.js';
import { newBoss, land, missed, pushBig, incoming, bossStep } from '../public/js/shared/world/tennis-boss.js';
import { bossShot, bossAt, tempo } from '../public/js/shared/tennis-boss-ball.js';
import { playTennis } from './tennis-play.js';
import { mul } from './race-play.js';

const world = (r = () => 0.5) => ({ rng: { next: r }, now: () => 10000 });
const boss = (star = 1, n = 2, form = '') => { const ps = new Map([0, 1].map((i) => [i, { i, id: `c${i}`, job: 'warrior', form, x: i * 3 - 1.5, y: -7, team: 0 }])); return { ps, out: [], G: { star, n, t0: 0, balls: [], on: [[0, 1], []], teams: [[0, 1], []], env: null, boss: newBoss(star, n), ids: 9, score: [0, 0], wall: [0, 0] } }; };
// ボスが (x, y) で w の 打ち方を した すぐ後（gap ミリ秒 前）に、こちらが 球を 打つ → ボスの 仕事（k … ok とどく・far のばす・miss とどかない）
function reply(star, { at = [0, 8.6], w = 'wind', gap = 950, rush = 0, walk = 0, ...h }, r = () => 0.5) {
  const st = boss(star, 1), B = st.G.boss, C = FIGHTS[star - 1], t = 10000 - gap, [x, y] = at, T = t + (w === 'wind' ? C.rest : C.big), hy = rush ? C.front : C.home; B.mv = [[t - 900, t - 10, 0, C.home, x, y], [T, T + (Math.hypot(x, hy - y) * 1000) / (C.cover && !walk ? C.side * 0.6 : C.back), x, y, C.cover && !walk ? -Math.sign(x) * C.cover : 0, hy, C.cover && !walk ? 1 : 0]];
  B.jobs = [{ k: 'ok', w, a: t - 200, t, x, y, s: 1, rest: T - t, lock: 1, sent: 1, rush: !!rush }]; const b = bossShot({ i: 0, x: 0, y: -8.5, z: 1, how: 'ground', t: 10000, kind: 'hit', q: 'good', ...h }, { id: 9, n: 4, run: 0 }); st.G.balls.push(b); incoming(world(r), st, b, 10000); return { st, b, j: B.jobs.at(-1) };
}
const beat = (star, o) => { const r = mul(7); let v = 0; for (let i = 0; i < 40; i++) v += { ok: 0, far: 0.5, miss: 1 }[reply(star, { ...o, gap: (o.gap || 950) + (r() - 0.5) * 240, at: [(o.at?.[0] ?? 0) + (r() - 0.5) * 0.8, (o.at?.[1] ?? 8.6) + (r() - 0.5) * 0.8] }, r).j.k]; return v / 40; }; // 0 … 全部 しっかり 返された・1 … 全部 決まった
test('ボスが 返した 球は 0。とどかなかった 球だけが 体力を へらす。のばして とどいた 球は、浮いて 返って くる', () => {
  for (const [o, k] of [[{ ax: 0 }, 'ok'], [{ kind: 'soft', ax: 0.7 }, 'far'], [{ at: [3.6, 9], ax: -1, how: 'smash', y: -4, z: 2.4 }, 'miss']]) {
    const { st, b, j } = reply(1, o), B = st.G.boss; assert.equal(j.k, k); for (let t = 10000; t < b.t1 + 900 && !st.out.some((e) => e[0] === 'd' || (e[0] === 'b' && e[1].by === 'B')); t += 16) bossStep(world(), st, t);
    const d = st.out.filter((e) => e[0] === 'd'), c = st.out.find((e) => e[0] === 'b' && e[1].by === 'B' && e[2] === b.id)?.[1]; if (k === 'miss') { assert.equal(d.length, 1); assert.ok(B.max - B.hp >= 1 && B.max - B.hp < 1.5 && !c); } else { assert.equal(d.length, 0); assert.equal(B.hp, B.max); assert.ok(c, '返って くる'); assert.equal(c.kind === 'weak', k === 'far'); if (k === 'far') assert.ok(c.h > 4 && c.t1 - c.t0 > 1300); }
  }
});
test('ボスごとの くせ: 弱い 所を つくと、ふつうに 角へ 打つより ずっと 効く', () => {
  const wide = { at: [2.6, 9], ax: -0.95 }, weak = [{ at: [2.6, 9], ax: -0.95, q: 'just' }, { kind: 'soft', ax: -0.7 }, { at: [1.5, 8.6], w: 'split', ax: -0.95, q: 'just' }, { at: [2.6, 9], ax: 0.95 }, { at: [1, 8.6], rush: 1, gap: 1700, kind: 'high', ax: -0.9 }];
  assert.ok(beat(1, weak[0]) > 0.8 && beat(1, wide) > beat(3, wide) + 0.15, '1 横が おそい'); assert.ok(beat(2, weak[1]) > 0.9 && beat(2, weak[0]) < 0.2 && beat(3, weak[1]) < 0.7, '2 強い 球は 止める・前が おそい'); assert.ok(beat(3, weak[2]) > 0.6 && beat(3, { ...weak[2], w: 'wind' }) < beat(3, weak[2]) - 0.3, '3 大きく 打った 後'); assert.ok(beat(4, weak[3]) > 0.4 && beat(4, wide) < 0.3 && beat(4, { ...weak[3], walk: 1 }) < 0.1 && beat(3, weak[3]) < 0.1, '4 走って いる 時だけ、逆を つける'); assert.ok(beat(5, weak[4]) > 0.9 && beat(5, { ...weak[4], rush: 0 }) < 0.2 && beat(5, { ...weak[4], kind: 'hit' }) < 0.2, '5 前に 出た 時の 頭の 上');
  for (let s = 1; s <= 5; s++) assert.ok(beat(s, { ax: 0.95 }) < 0.3, `★${s} 中央に いる 時に 角へ 打っただけでは 決まらない`);
});
test('返すだけでは 勝てない（どの ★でも）', async () => {
  for (const [star, n] of [[1, 2], [2, 1], [3, 3], [5, 4]]) { const p = await playTennis({ n, mode: 'boss', star, skill: 'ret', seed: 3 + star, up: 60, down: 60, jit: 30, stay: true }); assert.equal(p.res.length, 1); assert.ok(!p.res[0].win, `★${star} ${n}人`); }
});
test('球の 種類を 言葉で 知らせない・場面の 切れめが ない（落とした・決まった 後、2秒 までに 次の 球）。ボスの 居場所は 画面と サーバーで 同じ', async () => {
  const kinds = new Set(), said = new Set(), acts = new Set(); let gap = 0, last = 0, off = 0, n = 0; await playTennis({ n: 2, mode: 'boss', star: 5, seed: 6, skill: 'play', up: 90, down: 90, jit: 20, stay: true, on: (k, q) => {
    const st = q.run.st, G = st.G, now = q.world.now(); if (st.ph !== 'race' || !G || now < G.t0 || G.over) return; G.boss.hearts = G.boss.hmax; for (const j of G.boss.jobs) acts.add(j.w); if (G.balls.length || G.sv || G.boss.diz) last = now; else if (last) gap = Math.max(gap, now - last);
    for (const x of q.ps) { const g = x.g, s = g.st; if (!s?.G?.boss) continue; if (!s.seen) { s.seen = 1; const ev = g.event.bind(g); g.event = (e, t) => { kinds.add(e[0]); ev(e, t); }; g.say = (t) => said.add(t); } if (k % 10 === 0 && !G.boss.diz) { const a = bossAt(s.G.boss.mv, g.srv() - 120), b = bossAt(G.boss.mv, g.srv() - 120); off = Math.max(off, Math.hypot(a.x - b.x, a.y - b.y)); n++; } }
  } });
  for (const k of 'QKATW') assert.ok(!kinds.has(k), k); for (const t of said) assert.ok(['ハート回復！', '勝利！', 'ハートがなくなった…'].includes(t) || !/球|速|高|曲|風|氷|こお|せま|大/.test(t), t); assert.ok(acts.size >= 4, [...acts].join()); assert.ok(gap < 2000, `${gap}`); assert.ok(n > 100 && off < 1.2, `${off}`);
});
test('打ち合いが 続くほど 速い。決まると 元の 速さに もどる', async () => {
  assert.ok(tempo(4, 'boss') > tempo(2, 'boss') && tempo(0, 'boss') === 1 && tempo(2, 'boss') > tempo(1, 'boss') && tempo(6) > tempo(0)); const D = {}; let back = 0; await playTennis({ n: 2, mode: 'boss', star: 1, seed: 2, skill: 'ret', maxMin: 4, stay: true, on: (k, q) => {
    const G = q.run.st?.G; if (!G?.boss || q.run.st.ph !== 'race') return; G.boss.hearts = G.boss.hmax; for (const b of G.balls) if (b.by === 'B' && !b.c && b.kind === 'hit' && !b.free) { b.c = 1; (D[b.n] ||= []).push((b.t1 - b.t0) / Math.hypot(b.from[0] - b.to[0], b.from[1] - b.to[1])); if (!b.n) back++; }
  } });
  const av = (l) => l.reduce((a, c) => a + c, 0) / l.length, far = Object.keys(D).map(Number).filter((n) => n >= 8 && n <= 14).flatMap((n) => D[n]); assert.ok(far.length > 5 && back > 1, `${far.length} ${back}`); assert.ok(av(far) < av(D[0]) * 0.85, `${av(far)} ${av(D[0])}`);
});
test('球の 数: 3人までは 1つ、4人と 5人は 2つ。2つとも 走って 返す', async () => {
  assert.deepEqual(BALLS, [1, 1, 1, 2, 2]); for (const n of [3, 4, 5]) { let max = 0, two = 0; await playTennis({ n, mode: 'boss', star: 2, seed: 4, skill: 'ret', maxMin: 1.5, stay: true, on: (k, q) => { const st = q.run.st, B = st?.G?.boss; if (!B || st.ph !== 'race' || B.diz) return; B.hearts = B.hmax; max = Math.max(max, st.G.balls.filter((b) => b.kind !== 'toss').length); if (B.jobs.filter((j) => j.b && !j.sent && j.k !== 'miss').length > 1) two++; } }); assert.equal(max, BALLS[n - 1], `${n}人 ${max}`); assert.equal(two > 0, n > 3, `${n}人 ${two}`); }
});
test('へる ハート: ふつう 1・重い 球 2。人数が 多いほど ボスの 体力は 多い', () => {
  for (let star = 1; star <= 5; star++) { const st = boss(star); assert.equal(missed(st, { kind: 'big' }), 2); assert.equal(missed(st, { kind: 'hit' }), 1); assert.ok(HEARTS[star - 1].every((h) => h >= 5)); } for (let i = 1; i < 5; i++) assert.ok(HP_N[i] >= HP_N[i - 1]);
});
test('決まった 球の 分: 強い 球・スマッシュ・燃えた 球は 少し 多い。体力が 半分で 目を 回し、その 間も 少しずつ へる', () => {
  const hit = (o, B = {}) => { const st = boss(1, 2), b = st.G.boss; Object.assign(b, B); const was = b.hp; land(world(), st, { id: 1, by: 0, pow: 1, kind: 'hit', to: [0, 9], ...o }, 20000); return [was - b.hp, st]; }, [a] = hit({}), [s] = hit({ kind: 'smash', pow: 3 }), [f] = hit({ fire: 1 }), [z] = hit({}, { diz: 30000, dizN: 1 }); assert.ok(a === 1 && s > a && s < 1.4 && Math.abs(f - DMG.fire) < 0.02 && z < 0.3);
  const max = newBoss(1, 2).max, [, st] = hit({}, { hp: max * DIZZY_AT + 0.5 }); assert.ok(st.G.boss.diz > 20000 && st.out.some((e) => e[0] === 'D')); const [, again] = hit({}, { hp: max * 0.3, dizN: 1 }); assert.equal(again.G.boss.diz, 0, '1試合に 1回');
});
test('重い 球: ちょうどなら 1回・ふつうなら 2回・弱くても 3回で 返る。1人でも。足りない 時は 近くへ 浮く', () => {
  for (const [q, n] of [['just', 1], ['good', 2], ['weak', 3]]) { const st = boss(); let b = { kind: 'big', big: 1, push: 0 }, k = 0; for (; k < 9 && b.side !== 1; k++) { b = pushBig(world(), st, st.ps.get(k % 2), b, { t: 1000 + k * 1200, q, kind: 'hit', how: 'ground' }, 5 + k); if (b.side !== 1) assert.ok(b.t1 - b.t0 >= 900 && Math.hypot(b.to[0] - st.ps.get(k % 2).x, b.to[1] - st.ps.get(k % 2).y) < 2.5 && b.push < PUSH.need); } assert.equal(k, n, q); }
});
test('金の 球と 燃える 球: ボスは ハート・対戦は ゲージ。続くと 燃える。1人ずつの 記録も 残る', async () => {
  const st0 = { gold: 0, fire: 0, up: 0 }; for (const mode of ['vs', 'boss']) {
    let gold = null, p; for (let seed = 8; seed < 14 && !gold; seed++) p = await playTennis({ n: 2, mode, star: 2, seed, skill: 0.9, stay: true, on: (k, q) => { const st = q.run.st, G = st?.G; if (st?.ph !== 'race' || !G) return; if (G.boss) { G.boss.hearts = Math.min(G.boss.hearts, G.boss.hmax - 1); if (G.boss.run >= FIRE_AT.boss) st0.up++; } for (const b of G.balls) { if (b.gold) gold = b.id; if (b.fire) st0.fire++; } for (const g of q.ps) if (g.g.st?.G && !g.w) { g.w = 1; const e = g.g.event.bind(g.g); g.g.event = (x, n) => { if (x[0] === '$') { st0.gold++; assert.equal(x[2], mode === 'boss' ? 1 : 0); } e(x, n); }; } } });
    assert.ok(gold, `${mode} 金の 球`); for (const l of p.res[0].l) { assert.equal(l.length, 8); assert.ok(l[4] > 40 && l[4] < 400, `速さ ${l[4]}`); assert.ok(l[7] >= 1); }
  } assert.ok(st0.gold > 0 && st0.fire > 0 && st0.up > 0, JSON.stringify(st0)); assert.ok(GOLD.gauge > GOLD.all);
});
