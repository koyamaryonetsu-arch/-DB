// 職業の 段（基本・上級・超級・伝説・幻）で つく、家族ダンジョンの 技の 追加の 効き目: 表・竜のとりで・レース・説明
import test from 'node:test';
import assert from 'node:assert/strict';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { JOB_SIGNS, FORMS, jobSign } from '../public/js/shared/data/job-signs.js';
import { TIER_FX, TIER_LINES, tierOf, tierFx, tierLines } from '../public/js/shared/data/job-tier.js';
import { GAUGE, HEART, HEAL, HEAL_AT, CHEER, cheerUp, powerOf } from '../public/js/shared/data/famact-skills.js';
import { RACE_FORMS, entsOf, entHits, entAt, selfSkill, HOLD_S } from '../public/js/shared/data/race-skills.js';
import { newRacer, stepRacer, hitRacer, slowRacer, buildTrack } from '../public/js/shared/race-phys.js';
import { COURSES } from '../public/js/shared/data/race.js';
import { power } from '../public/js/shared/world/famact.js';
import { playSide } from './famact-play.js';
import { playRace } from './race-play.js';

const pick = (form, t) => Object.keys(JOB_SIGNS).find((j) => jobSign(j).form === form && tierOf(j) === t); // その 形・その 段の 本物の 職業
test('表: 上の 段ほど 多く、下の 段の 物は 全部 持つ。基本職・知らない 職業は そのまま', () => {
  assert.deepEqual(TIER_FX[0], { up: 1, pow: 1, race: 1, keep: 0, pause: 0, again: 0, heart: 0, ward: 0, glow: 0 }); assert.equal(TIER_FX.length, 5);
  for (let t = 1; t < 5; t++) for (const k of Object.keys(TIER_FX[0])) assert.ok(TIER_FX[t][k] >= TIER_FX[t - 1][k], `${t} ${k}`);
  for (const j of Object.keys(JOBS)) assert.equal(tierOf(j), JOBS[j].tier || 0, j); for (const j of ['', undefined, null, 'nai', '__proto__', 'constructor']) assert.equal(tierFx(j), TIER_FX[0]);
  for (const g of Object.keys(TIER_LINES)) { assert.equal(TIER_LINES[g].length, 3); assert.deepEqual([0, 1, 2, 3].map((t) => tierLines(g, Object.keys(JOBS).find((j) => tierOf(j) === t)).length), [0, 1, 2, 3]); } assert.deepEqual(tierLines('chase', 'maou'), []);
});
test('力: 基本職は 表の まま・上の 段は 25％ほど 上', () => { for (const form of Object.keys(FORMS)) for (const b of [true, false]) { const K = { form, skin: 'ball' }, a = powerOf(K, b), c = powerOf(K, b, TIER_FX[1].pow); assert.equal(powerOf(K, b, TIER_FX[0].pow), a); assert.ok(a ? c > a && Math.abs(c - a * TIER_FX[1].pow) <= 0.5 : c === 0, `${form} ${a} ${c}`); } });

// 竜のとりでの はじめの 所で、1人目だけが 1回 使う
async function once(jobs, fn, o = {}) {
  return playSide({ n: 2, seed: 7, up: 50, down: 50, jit: 10, skill: 0.6, again: false, maxMin: 2, jobs, ...o, on: async (k, p) => {
    const st = p.run.st; if (!st) return true; const [a, b] = p.ps;
    if (k < 40) return true; if (k === 40) { for (const f of st.foes.values()) f.hp = 0; for (const q of st.ps.values()) { q.max = 6; q.hp = 2; st.out.e.push(['+', q.i, 2]); } for (const q of p.ps) { q.g.st.inv = 1e15; q.g.st.gp = 0; q.g.st.foes.clear(); } return true; }
    for (const q of p.ps) q.g.st.inv = 1e15; if (k === 60) { a.g.st.gp = GAUGE.max; a.g.cast(a.g.st.my, a.g.st.b.x, a.g.st.b.y, a.g.st.b.face, performance.now()); }
    return fn(k - 60, a, b, st);
  } });
}
test('竜のとりで: 使った 後の ゲージ（超級から 3割）・伝説と 幻は 近くの 家族の ハートが 1つ もどる。画面の 数も サーバーと 同じ', { timeout: 200000 }, async () => {
  for (const [t, keep, heart] of [[0, 0, 0], [1, 0, 0], [2, 30, 0], [3, 30, 1], [4, 30, 1]]) {
    const j = pick('storm', t) || Object.keys(JOB_SIGNS).find((x) => tierOf(x) === t && !['heal'].includes(jobSign(x).form)); let seen = false;
    await once([j, 'warrior'], (k, a, b, st) => { if (k === 0) { assert.ok(Math.abs(a.g.st.gp - keep) < 1.5, `${j} ${a.g.st.gp}`); } if (k < 40) return true; const l = [...st.ps.values()]; seen = true; assert.deepEqual(l.map((q) => q.hp), [2 + heart, 2 + heart], `段${t} ${j}`); assert.equal(a.g.st.my.hp, 2 + heart); assert.equal(b.g.st.my.hp, 2 + heart); return false; });
    assert.ok(seen);
  }
});
test('竜のとりで: 遠い 人・たおれた 人の ハートは もどらない。満タンより 多くは ならない', { timeout: 100000 }, async () => {
  const j = pick('storm', 3); let seen = false;
  await playSide({ n: 3, seed: 3, up: 50, down: 50, jit: 10, skill: 0.6, again: false, maxMin: 2, jobs: [j, 'warrior', 'warrior'], on: (k, p) => {
    const st = p.run.st; if (!st || k < 60) return true; const l = [...st.ps.values()], a = p.ps[0]; for (const q of p.ps) q.g.st.inv = 1e15;
    if (k === 60) { l[0].hp = l[0].max; l[1].hp = 2; l[2].hp = 0; l[2].down = p.world.now(); l[1].x = l[0].x + HEART.r + 6; p.ps[1].g.warp(l[1].x, p.ps[1].g.st.b.y, true); return true; }
    if (k === 80) { l[1].hp = 2; l[1].x = l[0].x + HEART.r + 6; a.g.ev(['S', a.g.st.b.x, a.g.st.b.y, 1]); return true; }
    if (k < 92) return true; seen = true; assert.equal(l[0].hp, l[0].max); assert.ok(l[2].hp === 0 || l[2].hp > 1); return false;
  } });
  assert.ok(seen);
});
test('竜のとりで: 伝説の 回復の 技は、満タンの 後に もう 1つ', { timeout: 100000 }, async () => {
  const j = pick('heal', 3) || pick('heal', 4); assert.ok(j); let hit = false, back = false;
  await once([j, 'warrior'], (k, a, b, st) => { const l = [...st.ps.values()], ms = (k * 1000) / 60; if (!hit && ms > HEAL_AT + 200) { hit = true; assert.deepEqual(l.map((q) => q.hp), [6, 6]); for (const q of l) q.hp = 3; } if (ms > HEART.late + 200) { back = true; assert.deepEqual(l.map((q) => q.hp), [4, 4]); return false; } return true; });
  assert.ok(hit && back);
});
test('竜のとりで: 何人・何回 使っても、同じ 人の ハートは 決まった 間に 1つまで（たおれなく ならない）', { timeout: 100000 }, async () => {
  const j = pick('storm', 3); let n = 0;
  await once([j, j], (k, a, b, st) => { for (const q of [a, b]) if (k > 0 && k % 40 === 0) q.g.ev(['S', q.g.st.b.x, q.g.st.b.y, 1]); if (k < 400) return true; n++; assert.deepEqual([...st.ps.values()].map((q) => q.hp), [3, 3]); return false; });
  assert.ok(n);
});
test('竜のとりで: 応援の 技は、上の 段ほど 攻撃が 強く なる。弱い 応援が 重なっても 下がらない・終われば 元の まま', { timeout: 100000 }, async () => {
  assert.equal(cheerUp(TIER_FX[0].pow), CHEER.up); const hi = pick('cheer', 1), lo = pick('cheer', 0), A = { dmg: 10, fin: 25 }; let n = 0;
  await once([hi, lo], (k, a, b, st) => { if (k === 60) { assert.equal(st.cup, cheerUp(TIER_FX[1].pow)); assert.equal(a.g.st.cup, st.cup); assert.equal(b.g.st.cup, st.cup); assert.ok(power(st, A, 1) > 15 && power(st, A, 1e15) === 10); b.g.ev(['S', b.g.st.b.x, b.g.st.b.y, 1]); n++; } if (k < 120) return true; n++; assert.equal(st.cup, cheerUp(TIER_FX[1].pow)); assert.equal(power({ cheer: 9 }, A, 1), 15); return false; });
  assert.equal(n, 2);
});
test('竜のとりで: 上級からの 回復の 技は、少しの 間 みんなを 守る（基本職は 今まで どおり）・説明も その 形の 文', { timeout: 100000 }, async () => {
  for (const [t, on] of [[0, false], [1, true]]) { let n = 0; await once([pick('heal', t), 'warrior'], (k, a, b, st) => { if (k < 40) return true; n++; const w = st.wall - a.world.now(); assert.equal(w > 1000 && w < HEAL_AT + HEAL.safe, on, `${t} ${w}`); assert.equal(b.g.st.wall > b.g.srv(), on); return false; }); assert.ok(n); }
  const j = pick('heal', 3), l = tierLines('side', j, 'heal'); assert.equal(l.length, 3); assert.notEqual(l[0], tierLines('side', j)[0]); assert.deepEqual(l.slice(1), tierLines('side', j).slice(1)); assert.deepEqual(tierLines('side', pick('heal', 0), 'heal'), []);
});
test('竜のとりで: 上の 段の 守り・応援の 後は、少しの 間 ゲージが たまらない。基本職と ほかの 形は 今まで どおり', { timeout: 100000 }, async () => {
  for (const [f, t] of [['guard', 1], ['guard', 2], ['cheer', 0], ['cheer', 3], ['sweep', 2]]) {
    const j = pick(f, t), T = tierFx(j), ms = f === 'sweep' ? 0 : T.pause * 1000, k1 = Math.ceil((ms + 1500) / 16.6), at = {}; assert.equal(T.pause > 0, t > 0); let n = 0;
    await once([j, 'warrior'], (k, a) => { const s = a.g.st, q = s.gp; if (k === 0) at.g = q; if (ms && k === Math.floor(ms / 16.7) - 6) { assert.ok(Math.abs(q - GAUGE.max * T.keep) < 0.01, `${j} 止まる ${q}`); n++; } if (k < k1 + 60) return true; n++; assert.ok(q > at.g + 1, `${j} また たまる ${at.g} ${q}`); return false; }); assert.equal(n, ms ? 2 : 1, j);
  }
});
test('レースの 説明: 長さだけ かわる 形には「大きく」と 出さない', () => { for (const f of Object.keys(RACE_FORMS)) { const l = tierLines('race', 'maou', f); assert.equal(l.length, 3); assert.equal(l[0].includes('大きく'), ['sweep', 'shot', 'storm', 'drop', 'combo'].includes(f), f); assert.ok(l[0].length <= 16); } });
test('竜のとりで: 空から 落とす 技は、近くの 敵の 上に 落ちる（いない 時は 前の 方）', { timeout: 100000 }, async () => {
  const j = pick('drop', 1), T = tierFx(j); let ok = 0;
  await once([j, 'warrior'], (k, a, b, st) => {
    if (k === 1) { const q = a.g.st.sks.find((x) => x.own); assert.equal(q.z, T.up); assert.ok(q.pts.every(([x, y]) => Number.isFinite(x + y))); ok++; return true; }
    if (k === 200) { const g = a.g.st, f = [...st.foes.values()][0], b1 = g.b; g.foes.clear(); g.foes.set(1, { ...structuredClone(f), id: 1, hp: 5, dead: 0, ox: 0, oy: 0, flash: 0, seg: { t: a.g.srv() - 10, x: b1.x + 3, y: b1.y, d: 1, k: 0 } }); let p0 = null; try { g.gp = GAUGE.max; a.g.cast(g.my, b1.x, b1.y, b1.face, performance.now() + 9000); p0 = g.sks.at(-1).pts; } finally { g.foes.clear(); } assert.ok(p0.filter(([x]) => Math.abs(x - b1.x - 3) < 4).length >= 5, JSON.stringify(p0)); ok++; return false; }
    return true;
  });
  assert.equal(ok, 2);
});

test('レース: 基本職は 前と 同じ・上の 段は 一回り 大きく 長い。使った 本人には 当たらない', () => {
  for (const form of Object.keys(RACE_FORMS)) {
    const m = { i: 0, n: 1, form, t: 1000, s: 100, x: 0, v: 40, foes: [[1, 120, 2], [2, 150, -3]] }, a = entsOf(m, 7), b = entsOf(m, 7, 'gold', TIER_FX[0]), c = entsOf(m, 7, 'gold', TIER_FX[1]);
    assert.deepEqual(a, b); assert.equal(a.length, c.length);
    c.forEach((e, i) => { assert.ok(Math.abs(e.rx / a[i].rx - TIER_FX[1].race) < 1e-9 && Math.abs(e.rs / a[i].rs - TIER_FX[1].race) < 1e-9 && e.t0 === a[i].t0 && e.t1 === a[i].t1); if (e.kind === 'slow') assert.ok(e.hold > HOLD_S && e.hold < HOLD_S * 1.4); const p = entAt(e, e.t0); assert.ok(!entHits(e, e.t0, 0, { s: p.s, x: p.x, y: 0 })); });
    const go = (T) => { const r = newRacer({ st: { v: 3, a: 3, t: 3, w: 3 } }); r.gauge = 1; selfSkill(r, form, 0, T); assert.equal(r.gauge, T?.keep || 0); return r; }, l = [undefined, ...TIER_FX].map(go);
    for (const k of ['boost', 'ram', 'guard', 'cheer', 'ward']) { assert.equal(l[0][k], l[1][k], `${form} ${k}`); for (let t = 2; t < 6; t++) assert.ok(l[t][k] >= l[t - 1][k], `${form} ${k} 段${t - 1}`); } assert.ok(l[2].boost > l[1].boost && l[3].boost > l[2].boost, `${form} 加速`); assert.ok(l[4].ward > 0 && !l[3].ward);
  }
});
test('レース: 守りは 妨害を 1回だけ 防ぐ。岩には 効かない・時間で 消える', () => {
  const mk = () => { const r = newRacer({ st: { v: 3, a: 3, t: 3, w: 3 } }); r.v = 30; r.safe = 0; r.ward = 5; return r; };
  for (const f of [hitRacer, (r) => slowRacer(r, 2)]) { const r = mk(); assert.equal(f(r), 'block'); assert.equal(r.ward, 0); assert.ok(!r.spin && !r.slow && !r.boost); r.safe = 0; assert.notEqual(f(r), 'block'); assert.ok(r.spin || r.slow); }
  const r = mk(); assert.notEqual(hitRacer(r, true), 'block'); assert.ok(r.spin); const q = mk(), T = buildTrack(COURSES[0]); for (let i = 0; i < 6 * 60; i++) { q.safe = 9; stepRacer(T, q, { x: 0, brake: false }, 1 / 60); } assert.equal(q.ward, 0);
});
test('レース: 伝説の 職業で 走り切れる。守りの しるしは ほかの 人にも とどく・相手役には 段の 効き目なし', { timeout: 200000 }, async () => {
  const j = pick('storm', 3); let ward = 0, far = 0, cpu = 0;
  const p = await playRace({ n: 2, star: 1, seed: 4, skill: 0.7, up: 60, down: 60, jit: 20, jobs: [j, 'warrior'], on: (k, play) => { const st = play.run.st, g = play.ps[0].g.st, h = play.ps[1].g.st; if (!st || st.ph !== 'race' || !g?.r) return; if (g.r.ward) ward++; const o = h?.ps?.get(g.me); if (o && o.f & 1024) far++; for (const q of g.ps.values()) if (q.cpu) { cpu++; assert.equal(q.T, TIER_FX[0]); } } });
  assert.ok(ward > 30 && far > 20 && cpu > 0, `${ward} ${far} ${cpu}`); assert.ok(p.res[0].l.filter((q) => q[0] < 2).every((q) => q[1] > 0));
});
test('窓の 説明: 段の 効き目が 短く 出る（基本職・ほかの 扉は 空）', async () => {
  const { TIER_COLORS } = await import('../public/js/client/fd-kit.js');
  for (const j of Object.keys(JOBS)) for (const g of ['side', 'race']) { const s = tierLines(g, j, jobSign(j).form); assert.equal(s.length > 0, tierOf(j) > 0, j); assert.ok(s.every((t) => t.length <= 16), s); assert.equal(!!TIER_COLORS[tierOf(j)], s.length > 0); }
});
