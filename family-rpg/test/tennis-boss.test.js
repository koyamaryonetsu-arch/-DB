// テニスの ボス戦（data/tennis-boss.js・world/tennis-boss.js）と 楽しさ（金の 球・燃える 球・1人ずつの 記録）
import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, FIGHTS, DMG, PUSH } from '../public/js/shared/data/tennis-boss.js';
import { FIRE_AT, GOLD } from '../public/js/shared/data/tennis.js';
import { newBoss, land, missed, pushBig } from '../public/js/shared/world/tennis-boss.js';
import { bossAim } from '../public/js/shared/tennis-shot.js';
import { playTennis } from './tennis-play.js';

const world = { rng: { next: () => 0.5 }, now: () => 5000 };
const boss = (star = 1, n = 2) => { const ps = new Map([0, 1].map((i) => [i, { i, id: `c${i}`, job: 'warrior', x: i * 3 - 1.5, y: -7, team: 0 }])); return { ps, out: [], G: { star, n, t0: 0, balls: [], on: [[0, 1], []], teams: [[0, 1], []], env: null, boss: Object.assign(newBoss(star, n), { weak: { k: 1, t: 0, was: 0 } }), ids: 0 } }; };
test('場面: 同じ 物は 続かない・はじめは その ボスの 得意な 場面・目を 回した 後は 新しい 場面・画面にも 同じ 名前が 出る', async () => {
  for (const star of [1, 3, 5]) {
    const l = [], seen = new Set(); let no = 0, after = ''; const p = await playTennis({ n: 3, mode: 'boss', star, seed: 20 + star, skill: 0.7, stay: true, up: 60, down: 60, on: (k, q) => { const B = q.run.st?.G?.boss; if (!B || q.run.st.ph !== 'race') return; B.hearts = B.hmax; if (B.sc && B.sc.no !== no) { no = B.sc.no; l.push(B.sc.k); if (B.step && !after) after = B.sc.k; } const s = q.ps[0].g.st?.G?.boss?.sc; if (s) seen.add(s.k); } });
    assert.ok(p.res[0].win); assert.equal(l[0], FIGHTS[star - 1].base[0][0]); assert.equal(after, FIGHTS[star - 1].half[0][0]); for (let i = 1; i < l.length; i++) assert.notEqual(l[i], l[i - 1], l.join()); for (const k of new Set(l)) assert.ok(seen.has(k) && SCENES[k].name.length <= 6, k); assert.ok(new Set(l).size >= 3, l.join());
  }
});
test('ねらう 方が 2倍 以上 早い: 光って いる 所・ボスの いない 方。当てると 弱点は 別の 所へ', () => {
  assert.deepEqual([bossAim(1, 0, 1)[1], bossAim(-1, 0, 1)[1], bossAim(0, 0, 0)[1], bossAim(-1, 2.5, 1)[1], bossAim(-1, 0.4, 1)[1]], ['weak', '', 'weak', 'open', '']);
  const hit = (o) => { const st = boss(), hp = st.G.boss.hp; land(world, st, { id: 1, by: 0, pow: 1, kind: 'hit', fly: 1, ...o }, 1000); return [hp - st.G.boss.hp, st]; }, [a] = hit({}), [b, st] = hit({ aim: 'weak' }), [c] = hit({ aim: 'open' }), [d] = hit({ aim: 'weak', fire: 1 }), [m] = hit({ was: 'mini' });
  assert.ok(b >= a * 2 && c > a * 1.5 && Math.abs(d / b - DMG.fire) < 1e-6 && m < a); assert.notEqual(st.G.boss.weak.k, 1); assert.equal(st.out.at(-1)[0], 'K');
});
test('へる ハート: ふつう 1・大玉 2か 3・小さい 球は 2つ 落として 1', () => {
  for (let star = 1; star <= 5; star++) { const st = boss(star), B = st.G.boss; B.sc = { k: 'big', until: 9e9, miss: 0 }; const n = missed(st, { kind: 'big' }, 1000); assert.ok(n === 2 || n === 3); assert.ok(n < B.hmax); assert.equal(B.sc.until, 0); B.sc = { k: 'many', until: 9e9, miss: 0 }; assert.equal([1, 2, 3, 4].reduce((s) => s + missed(st, { kind: 'mini' }, 1000), 0), 2); B.sc = { k: 'rally', until: 9e9 }; assert.equal(missed(st, { kind: 'hit' }, 1000), 1); }
});
test('大玉: ちょうどなら 1回・ふつうなら 2回・弱くても 3回で 返る。1人でも。足りない 時は 近くへ 浮く', () => {
  for (const [q, n] of [['just', 1], ['good', 2], ['weak', 3]]) { const st = boss(); let b = { kind: 'big', big: 1, push: 0 }, k = 0; for (; k < 9 && !b.fly; k++) { b = pushBig(world, st, st.ps.get(k % 2), b, { t: 1000 + k * 1200, q, kind: 'hit', how: 'ground' }, 5 + k); if (!b.fly) assert.ok(b.side === 0 && b.t1 - b.t0 >= 900 && Math.hypot(b.to[0] - st.ps.get(k % 2).x, b.to[1] - st.ps.get(k % 2).y) < 2.5 && b.push < PUSH.need); } assert.equal(k, n, q); }
});
test('金の 球と 燃える 球: ボスは ハート・対戦は ゲージ。続くと 燃える。1人ずつの 記録も 残る', async () => {
  const st0 = { gold: 0, fire: 0, up: 0 }; for (const mode of ['vs', 'boss']) {
    let gold = null, p; for (let seed = 8; seed < 14 && !gold; seed++) p = await playTennis({ n: 2, mode, star: 2, seed, skill: 0.9, stay: true, on: (k, q) => { const st = q.run.st, G = st?.G; if (st?.ph !== 'race' || !G) return; if (G.boss) { G.boss.hearts = Math.min(G.boss.hearts, G.boss.hmax - 1); if (G.boss.run >= FIRE_AT.boss) st0.up++; } for (const b of G.balls) { if (b.gold) gold = b.id; if (b.fire) st0.fire++; } for (const g of q.ps) if (g.g.st?.G && !g.w) { g.w = 1; const e = g.g.event.bind(g.g); g.g.event = (x, n) => { if (x[0] === '$') { st0.gold++; assert.equal(x[2], mode === 'boss' ? 1 : 0); } e(x, n); }; } } });
    assert.ok(gold, `${mode} 金の 球`); for (const l of p.res[0].l) { assert.equal(l.length, 8); assert.ok(l[4] > 40 && l[4] < 400, `速さ ${l[4]}`); assert.ok(l[7] >= 1); }
  } assert.ok(st0.gold > 0 && st0.fire > 0 && st0.up > 0, JSON.stringify(st0)); assert.ok(GOLD.gauge > GOLD.all);
});
test('大玉: どの ★でも、体力が 半分に なった 後の はじめの 場面で かならず 出る', async () => {
  for (const star of [1, 2, 3, 4, 5]) {
    assert.equal(FIGHTS[star - 1].half[0][0], 'big', `★${star} の 先頭`);
    let after = 0, first = '', ball = false; const p = await playTennis({ n: 2 + (star % 3), mode: 'boss', star, seed: 90 + star, skill: 0.7, stay: true, up: 60, down: 60, on: (k, q) => { const G = q.run.st?.G, B = G?.boss; if (!B || q.run.st.ph !== 'race') return; B.hearts = B.hmax; if (B.step && !after) after = B.sc?.no || B.no || 1; if (B.step && !B.diz && B.sc && !first) first = B.sc.k; if (G.balls.some((b) => b.big)) ball = true; } });
    assert.ok(p.res[0].win); assert.equal(first, 'big', `★${star}`); assert.ok(ball, `★${star} の 球`);
  }
});
