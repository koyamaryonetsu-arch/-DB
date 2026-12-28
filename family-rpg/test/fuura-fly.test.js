// 第6部「フウラと飛ぶ」: 表・飛び終わるまで・おくれ・切れた 時・後から 来た 時（画面なし。流し方は fuura-fly-sim.js）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FLIGHTS, KINDS, BOX, V0 } from '../public/js/shared/data/fuura-fly.js';
import { flightOf, windAt, thingAt, touches, fly, secAt, diving } from '../public/js/shared/fuura-path.js';
import { LOAD_MS } from '../public/js/shared/world/fuura-fly.js';
import { makeSky } from './fuura-fly-sim.js';

const LONG = 1500000, sum = (l) => l.reduce((a, b) => a + b, 0);
test('表: 物・風・出来事が 区切りの 中に あり、よけられる', () => {
  for (const id of Object.keys(FLIGHTS)) { const F = flightOf(id); for (const S of F.secs) {
    for (const q of S.things) { assert.ok(KINDS[q.k], q.k); assert.ok(q.d > S.base + 40 && q.d < S.end - S.calm, `${q.id} 始まりと 静かな 所には ない`); assert.ok(Math.abs(q.x) <= BOX.x && Math.abs(q.y) <= BOX.y); }
    for (const [d, k, n] of S.aimed) { assert.ok(KINDS[k].hp, '飛んで 来る 物は 打ち払える'); assert.ok(d > S.base && d + (n - 1) * 9 < S.end - S.calm); }
    for (const w of S.winds) for (let d = w.d0; d <= w.d1; d += 5) { const [x, y] = windAt(w, d); assert.ok(Math.abs(x) <= BOX.x && Math.abs(y) <= BOX.y); }
    for (const [d] of [...S.events, ...S.lines.map(([e]) => [S.base + e])]) assert.ok(d >= S.base && d <= S.end);
    // どの 物の 所でも、当たらない 広さが 半分より 多い（前後 6マスの 物と いっしょに 見て）
    for (const q of S.things) { const near = S.things.filter((o) => Math.abs(o.d - q.d) < 6); let ok = 0, all = 0; for (let x = -BOX.x; x <= BOX.x; x += 0.5) for (let y = -BOX.y; y <= BOX.y; y += 0.4) { all++; if (!near.some((o) => touches(o, { x, y }, o.d, 0))) ok++; } assert.ok(ok / all > 0.5, `${q.id} ${(ok / all).toFixed(2)}`); }
    const g = S.events.find((e) => e[1] === 'ghost'); if (g) for (const q of S.things) assert.ok(q.d < g[0] || q.d > g[0] + 5.4 * V0 * 0.5, `${q.id} 人影を 見る 間は、あぶない 物が ない`);
  } }
});
test('さいごの 落ちる 所: 手綱に かかわらず まん中へ', () => {
  const F = flightOf('c18a'), S = F.secs.at(-1), at = S.events.find((e) => e[1] === 'dive')[0], p = { D: at + 1, x: 6, y: -3, vx: 0, vy: 0, v: V0 }; for (let i = 0; i < 240; i++) fly(p, { x: 1, y: -1 }, 1 / 60, F); assert.ok(diving(secAt(F, p.D), p.D)); assert.ok(Math.abs(p.x) < 0.8 && Math.abs(p.y) < 0.8, `${p.x} ${p.y}`);
  const a = thingAt(F.secs[0].things[0], 10, 500), b = thingAt(F.secs[0].things[0], 10, 500); assert.deepEqual(a, b);
});
test('1人・2人・5人で さいごまで。上手な 人は 落ちない・ふつうの 時間で 終わる', async () => {
  for (const n of [1, 2, 5]) { const k = makeSky({ n, seed: n, skill: 0.9, guard: 0.8, helpers: n === 1 ? 2 : 0 }), t = k.T.t; k.start(); assert.deepEqual(await k.go(LONG), {}); assert.equal(k.people[0].falls, 0); const sec = (k.T.t - t) / 1000; assert.ok(sec > 95 && sec < 200, `${sec}`); assert.ok(k.people.every((c) => c.ended)); assert.equal(k.world.flies.size, 0); }
});
test('むずかしさ: 初めての 人は 何回か 落ちる・ふつうの 人は ほとんど 落ちない・だれでも 終わる', async () => {
  const falls = async (o) => { const l = []; for (let s = 1; s <= 8; s++) { const k = makeSky({ ...o, seed: s }); k.start(); assert.deepEqual(await k.go(LONG), {}); l.push(k.people[0].falls); } return l; };
  const a = await falls({ n: 4, skill: 0.25, guard: 0.3 }), b = await falls({ n: 4, skill: 0.55, guard: 0.6 }); assert.ok(sum(a) >= 6 && Math.max(...a) <= 9, a.join()); assert.ok(sum(b) <= 6, b.join()); assert.ok(sum(a) > sum(b));
});
test('何も さわらない: フウラが 自分で 飛んで 終わる', async () => { for (const n of [1, 3]) { const k = makeSky({ n }); for (const c of k.people) c.idle = true; k.start(); assert.deepEqual(await k.go(LONG), {}); } });
test('おくれ 片道 0.3秒・0.6秒でも 終わり、手綱の 人の 鳥は 引きもどされない', async () => {
  for (const lag of [300, 600]) { const k = makeSky({ n: 3, lag, skill: 0.8 }); k.start(); let back = 0, was = 0, no = 0; assert.deepEqual(await k.go(LONG, () => { const q = k.people[0].st; if (q) { if (q.no === no && q.p.D < was - 0.01) back++; no = q.no; was = q.p.D; } return false; }), {}); assert.equal(back, 0); assert.ok(k.people[0].falls <= 2, `${lag} ${k.people[0].falls}`); }
});
test('手綱の 人が 切れる・止まる → つぎの 人へ。もどって 来ても つづく', async () => {
  for (const how of ['away', 'freeze']) {
    const k = makeSky({ n: 3, skill: 0.8 }); k.start(); await k.go(20000); const st = k.state(), [a] = k.people; assert.equal(st.rein, 0); const D = st.p.D; if (how === 'away') { a.s.conn = null; a.s.away = true; } else a.freeze = true;
    await k.go(4000); assert.equal(st.rein, 1); assert.ok(st.p.D > D + 40, '進みつづける'); assert.equal(k.people[1].st.rein, 1); if (how === 'away') { a.s.conn = { fly: 1 }; a.s.away = false; a.st = null; } else a.freeze = false;
    await k.go(3000); assert.ok(a.st, 'もう いちど 全部 とどく'); assert.equal(a.st.rein, 1); assert.deepEqual(await k.go(LONG), {});
  }
});
test('全員 切れる: すぐ には 止まらず 自分で 飛ぶ・もどれば つづき', async () => {
  const k = makeSky({ n: 2, skill: 0.8 }); k.start(); await k.go(20000); const D = k.state().p.D; for (const c of k.people) c.freeze = true; await k.go(9000); assert.ok(k.state().p.D > D + 120); for (const c of k.people) c.freeze = false; assert.deepEqual(await k.go(LONG), {});
});
test('後から 来た 家族・じゅんびが 終わらない 人・手綱を わたす', async () => {
  const k = makeSky({ n: 2, skill: 0.8 }); k.people[1].slow = true; k.start(); const t = k.T.t; await k.go(60000, () => k.state()?.ph === 'fly'); assert.ok(k.T.t - t <= LOAD_MS + 200, '1人の ために 待ち続けない');
  const c = k.join({ slow: true }); await k.go(1500); assert.ok(c.st, '後から 来た 人にも とどく'); assert.equal(c.st.who.length, 3); const st = k.state(); k.people[1].send({ no: st.no, e: [['R', 2]] }); await k.go(300); assert.equal(st.rein, 0, '手綱で ない 人は わたせない');
  await k.go(LONG, () => { const q = k.state(); return q?.ph === 'fly' && q.p.D > q.F.secs[0].end - 60; }); k.people[0].send({ no: st.no, e: [['R', 2]] }); await k.go(500); assert.equal(st.rein, 2); assert.equal(c.st.rein, 2); assert.deepEqual(await k.go(LONG), {});
});
test('画面が 前の 版だけ → 飛ばずに つづきへ・台本が 止まった → 終わる・うその 送り', async () => {
  const a = makeSky(); a.people[0].s.conn = {}; a.start(); await a.go(100); assert.deepEqual(a.res, { skip: true }); const m = makeSky({ n: 2, skill: 0.8 }); m.people[0].s.conn = {}; m.start(); await m.go(12000); assert.equal(m.state().rein, m.state().ps[0].i); assert.equal(m.state().ps[0].s, m.people[1].s, '新しい 画面の 人が 手綱'); assert.deepEqual(await m.go(LONG), {});
  const b = makeSky(); b.start(); await b.go(9000); b.run.aborted = true; await b.go(200); assert.deepEqual(b.res, { aborted: true });
  const c = makeSky({ n: 2 }); c.start(); await c.go(9000); const st = c.state(), D = st.p.D; for (const e of [null, 5, ['h'], ['h', 'x'], ['z', {}], ['R', 'a'], ['R', 99], ['なに']]) for (const q of c.people) q.send({ no: st.no, p: ['x', 1e9, null], e: [e] }); c.people[0].send({ no: st.no, p: [99999, 0, 0, 0, 0, 22] }); await c.go(200); assert.ok(st.p.D < D + 60, 'とんで 進めない'); assert.ok(Number.isFinite(st.p.x)); assert.deepEqual(await c.go(LONG), {});
});
