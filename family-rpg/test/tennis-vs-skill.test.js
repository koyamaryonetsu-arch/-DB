// テニスの 対戦: 技の 10の 形が はっきり ちがって 点に つながる・ドロップショットが 決まりすぎない・コンピューターの 強さ 4段（長い 測りは tools/sim-tennis.mjs）
import test from 'node:test';
import assert from 'node:assert/strict';
import { TENNIS_FORMS, SKILL, CPU_LV, CPU_MID, TIMING, REACH, PUSH_BY, HALF, WALL_MS, lvOf } from '../public/js/shared/data/tennis.js';
import { TO_BOSS } from '../public/js/shared/data/tennis-boss.js';
import { ballAt, bounceAt, touchOf, showAt, dashOf } from '../public/js/shared/tennis-ball.js';
import { shotOf, boostOf } from '../public/js/shared/tennis-shot.js';
import { onTennis } from '../public/js/shared/world/tennis.js';
import { playTennis } from './tennis-play.js';
import { watchDrop, winRate, jobOf } from '../tools/sim-tennis.mjs';

const H = { i: 0, team: 0, x: 1, y: -9, z: 1, t: 1000, kind: 'hit', how: 'ground', q: 'just', ax: 1, ay: 0 }, C = { id: 1, fast: 1, n: 3 }, ms = (b) => b.t1 - b.t0, skill = (form, h = {}, c = {}) => shotOf({ ...H, kind: 'skill', form, ...h }, { ...C, ...c }), plain = shotOf(H, C);
test('球の 技: ふつうの 強い 球より はっきり 速いか、大きく 動く', () => {
  const shot = skill('shot'), rush = skill('rush'), sweep = skill('sweep'), storm = skill('storm'), drop = skill('drop');
  assert.ok(ms(shot) >= 430 && ms(shot) <= 540, `${ms(shot)}`); for (const f of Object.keys(TENNIS_FORMS)) { if (f !== 'shot') assert.ok(ms(skill(f)) > ms(shot), f); if (f !== 'drop') assert.ok(ms(skill(f)) < ms(plain) * 0.93, `${f} ${ms(skill(f))} ${ms(plain)}`); }
  assert.ok(shot.to[1] > 10 && ballAt(shot, 1000 + ms(shot) * 0.45).z < ballAt(plain, 1000 + ms(plain) * 0.45).z, '低く 奥へ'); assert.ok(rush.heavy && ms(rush) < ms(plain) * 0.85);
  const kick = (b) => Math.abs(ballAt(b, b.t1).x - ballAt(b, bounceAt(b)).x); assert.ok(kick(sweep) > kick(plain) * 3 && kick(sweep) > 2.2, `${kick(sweep)}`); assert.ok(storm.fakes.length === 2 && storm.fakes.every((d) => Math.abs(storm.to[0] + d) <= HALF));
  const top = (b, a, z) => Math.max(...Array.from({ length: 40 }, (_, i) => ballAt(b, a + ((z - a) * i) / 39).z)); assert.ok(top(drop, drop.t0, bounceAt(drop)) > 8 && top(drop, bounceAt(drop), drop.t1) > 2.2, '空へ・頭の 上へ'); assert.ok(showAt(storm) > 0 && showAt(drop) > 0); for (const b of [shot, rush, sweep, plain]) assert.equal(showAt(b), 0, '印は すぐ 出る');
});
test('技の 球も 長い 打ち合いで 速く なる。コートの 中に 落ちて、よく 読んで 立てば 返せる', () => {
  for (const f of Object.keys(SKILL).filter((k) => k !== 'own')) for (const ax of [-1, 0, 1]) for (const up of [1, 1.15]) { const b = skill(f, { ax, up }), c = skill(f, { ax, up }, { n: 22 }); assert.ok(ms(c) <= ms(b), f); if (f !== 'shot' || up < 1.1) assert.ok(ms(c) < ms(b), f); const a = touchOf(b, b.t1, ...b.to); assert.equal(a.q, b.heavy ? 'weak' : 'just', f); assert.equal(touchOf(b, b.t1 + TIMING.just - 5, b.to[0], b.to[1] + 1).how, 'ground'); }
  const d = skill('drop'); assert.equal(touchOf(d, d.t1 - 120, d.to[0], 7.5), null, '手前では 頭の 上を こえる');
});
test('重い 球: 返すと 短く 浮いて、後ろへ 押される（人も コンピューターも）。回復の 間は 弱い 返しに ならない', async () => {
  const r = shotOf({ ...H, q: 'weak', heavy: 1 }, C), w = shotOf({ ...H, q: 'weak' }, C); assert.ok(r.to[1] < w.to[1] - 1 && r.h > w.h); const b = skill('rush'); assert.equal(touchOf(b, b.t1, ...b.to, { sure: true }).q, 'good'); assert.equal(touchOf(plain, plain.t1 + 400, ...plain.to, { sure: true }).q, 'good');
  let back = [0, 0]; for (const seed of [1, 2, 3, 4]) { let seen = null; await playTennis({ n: 2, seed, skill: 1, jobs: ['railman'], stay: true, maxMin: 4, on: (k, q) => { const st = q.run.st, G = st.G; if (st.ph !== 'race' || !G) return; for (const p of st.ps.values()) p.gauge = 1; if (seed > 2) for (const p of q.ps) p.off = true; const now = q.world.now(), h = G.balls.find((o) => o.heavy); if (h) seen = { id: h.id, t: h.side }; else if (seen) { const p = [...st.ps.values()].find((o) => o.team === seen.t), g = G.balls.find((o) => o.by === p.i); if (g && !seen.y) { seen.y = p.y; seen.at = now; } if (seen.y && now > seen.at + 260) { if ((p.y - seen.y) * (p.team ? 1 : -1) > PUSH_BY * 0.5) back[seed > 2 ? 1 : 0]++; seen = null; } } } }); }
  assert.ok(back[0] > 1 && back[1] > 1, `${back}`);
});
test('連打・応援・壁: 打つ 球が はっきり 速い。ボス戦の 球は かわらない', async () => {
  for (const [a, b] of [[boostOf(3, 0), 0.9], [boostOf(0, 1), 0.93]]) assert.ok(ms(shotOf({ ...H, boost: a }, C)) < ms(plain) * b); assert.equal(boostOf(0, 0), 1); for (const f of Object.keys(TENNIS_FORMS)) { const h = { ...H, kind: 'skill', form: f }, c = { id: 1, boss: true, n: 0 }, b = shotOf(h, c); assert.deepEqual(shotOf({ ...h, boost: 0.8 }, c), b); if (TO_BOSS.form[f]) assert.equal(ms(b), TO_BOSS.form[f]); }
  let wall = 0, gone = 0; for (const seed of [1, 2, 3]) { let at = 0; await playTennis({ n: 2, seed, skill: 'home', jobs: [jobOf('guard')], stay: true, maxMin: 3, on: (k, q) => { const st = q.run.st, G = st.G, now = q.world.now(); if (st.ph !== 'race' || !G) return; for (const p of st.ps.values()) p.gauge = 1; const b = G.balls.find((o) => o.by === 'W'); if (b) { wall++; assert.ok(b.quick && b.pow === 2); } const on = G.wall[0] > 0; if (on && !at) at = now; if (!on && at && now - at > WALL_MS * 0.95) gone++; if (!on) at = 0; } }); } assert.ok(wall > 0 && gone > 0, `${wall} ${gone}`);
});
test('ドロップ: 長く 飛ぶ・走りだす 助け・続けると 高く 浮く。前に いる 人には 決まらず、線の 後ろでも 半分より 決まらない', async () => {
  const d = (n, y = -9) => shotOf({ ...H, y, kind: 'soft', q: 'good' }, { ...C, soft: n }); assert.ok(ms(d(0)) > 850 && ms(d(0, -2)) > 780); for (const n of [1, 2, 3]) assert.ok(d(n).h > d(n - 1).h && ms(d(n)) > ms(d(n - 1)) && d(n).to[1] > d(n - 1).to[1]); assert.ok(dashOf({ x: 0, y: 9, team: 1 }, { x: 0, y: -1 }, [d(0)]) > 1); assert.ok(Math.abs(d(0).to[1]) + REACH < 6);
  for (const [y, most] of [[3, 0.14], [8.8, 0.3], [11.2, 0.45]]) { const sum = { back: 0, win: 0 }; for (let s = 1; s <= 8; s++) await watchDrop(y, { seed: s, sum }); assert.ok(sum.win + sum.back > 60 && sum.win / (sum.win + sum.back) < most, `${y} ${JSON.stringify(sum)}`); }
  for (const [cpu, most] of [[0, 0.5], [1, 0.35], [3, 0.2]]) { const sum = { back: 0, win: 0, cpu }; for (let s = 1; s <= 8; s++) await watchDrop(8.8, { mode: 'cpu', n: 1, seed: s, sum }); assert.ok(sum.win / (sum.win + sum.back) < most, `強さ${cpu} ${JSON.stringify(sum)}`); }
});
test('コンピューター: よわい＜ふつう＜つよい＜最強。人は どれにも 勝てる 時が ある', async () => {
  const l = []; for (const cpu of [0, 1, 2, 3]) { const [w, p] = await winRate({ n: 1, star: 2, cpu }, 14); l.push([w, p[0] / (p[0] + p[1])]); } const s = JSON.stringify(l); for (const k of [1, 2, 3]) assert.ok(l[k][1] < l[k - 1][1], s); assert.ok(l[0][0] > 0.75 && l[3][0] < 0.45 && l[3][1] > 0.15, s);
});
test('強さの えらび方: えらぶ 人だけ・したくの 間も・知らない 値は ふつう・もう一度でも 残る・切れた 人の かわりは ふつう', async () => {
  assert.deepEqual([undefined, null, 'x', 9, -1, 1.5, 0, 3].map(lvOf), [1, 1, 1, 1, 1, 1, 0, 3]); assert.equal(CPU_LV[CPU_MID], 'ふつう'); let ok = 0, last = '';
  await playTennis({ n: 3, seed: 2, stay: true, maxMin: 1, on: (k, q) => {
    const st = q.run.st, put = (i, o) => onTennis(q.world, q.bots[i].s, { t: 'tn', n: 0, no: st.no, e: [['o', o]] }), host = st.host, other = (host + 1) % 3; if (st.ph === last) return; last = st.ph;
    if (st.ph === 'menu') { put(host, { mode: 'vs', star: 1, cpu: 3 }); assert.equal(st.opt.cpu, 3); put(other, { mode: 'vs', star: 1, cpu: 0 }); assert.equal(st.opt.cpu, 3); put(host, { mode: 'vs', star: 1 }); assert.equal(st.opt.cpu, 1, '前の 版の 画面'); ok++; }
    if (st.ph === 'ride') { put(host, { mode: 'boss', star: 4, cpu: 2 }); assert.deepEqual([st.opt.cpu, st.opt.mode, st.opt.star], [2, 'vs', 1], 'したくの 間は 強さだけ'); ok++; }
    if (st.ph === 'load') { assert.equal(st.G.lv, 2); ok++; } if (st.ph === 'race') { put(host, { cpu: 0 }); assert.equal(st.opt.cpu, 2); assert.equal(st.G.lv, 2); ok++; return false; }
  } }); assert.equal(ok, 4);
  let again = 0; await playTennis({ n: 1, seed: 1, skill: 0, cpu: 3, maxMin: 6, stay: false, on: (k, q) => { const st = q.run.st; q.ps[0].plan.stay = 1; if (st.ph === 'result' && q.world.now() > st.shown + 700) { onTennis(q.world, q.bots[0].s, { t: 'tn', no: st.no, e: [['M']] }); assert.deepEqual([st.ph, st.opt.cpu], ['menu', 3]); again = 1; return false; } } }); assert.ok(again);
});
