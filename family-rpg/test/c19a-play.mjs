// 第6部 第2章 第1幕の しかけを 本物の サーバーで（node --import ./test/c19a-open-hook.mjs test/c19a-play.mjs。test/c19a-play.test.js から）※ ネタバレ注意
//   育つ道・葉の 舟・根の 海の 舟を、1人・4人・はなれて いる 時・途中で 切れた 時・サーバーを 入れ直した 時で
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C19A as C, C19A_MAP as M } from '../public/js/shared/maps/c19a-flags.js';
import { C19A_MARK as K } from '../public/js/shared/maps/c19a-names.js';
import { PLAY19, C19A_POS as P } from '../public/js/shared/maps/c19a-rows.js';
import { safe19, SEA19 } from '../public/js/shared/c19a-rules.js';

const F = [C.start, ...Object.values(K).filter((k) => /_m_|^c19a_mark/.test(k) && ![K.tmai, K.amai].includes(k))], at = (b) => [Math.floor(b.s.x), Math.floor(b.s.y)];
const crowd = async (n, seed = 7) => { const w = fixedWorld(seed), l = []; for (let i = 0; i < n; i++) { const b = await person(w, `家族${i}`, F); l.push(b); if (i) joinParty(w, l[0], b); await b.settle?.(); } for (const b of l) b.s.repelUntil = 1e15; w.offline = false; w.awayMs = 1e7; return [w, l]; };
const put = async (w, l, map, x, y) => { for (const b of l) { w.placeSession(b.s, map, x + 0.5, y + 0.5, 'up', true); b.s.trapMap = map; b.s.trapSafe = 0; b.s.busy = null; } await step(w, l, 2); };
const st = (w, b) => w.play19.state(w, b.s), look = (b, x, y) => { b.s.moving = false; b.send({ t: 'interact', kind: 'tile', x, y }); };
const safe = (w, b, why) => { const [x, y] = at(b); assert.ok(!isBlocked(MAPS[b.s.map], x, y, w.hasFlagFn(b.s)), `${why}: かべの 中 ${b.s.map} ${x},${y}`); if (PLAY19[b.s.map]) assert.ok(safe19(PLAY19[b.s.map], st(w, b), x, y), `${why}: 帰れない 所 ${b.s.map} ${x},${y}`); };
const use = async (w, l, b, x, y) => { b.choice = 0; look(b, x, y); assert.ok(await quiet(w, l), `終わらない ${x},${y}`); };
const said = (b, t) => b.msgs.some((m) => m.t === 'toast' && m.text.includes(t));
const walk = (b, x, y) => b.send({ t: 'move', x, y, dir: 'up', moving: true, seq: b.s.posSeq });
const soil = (id) => PLAY19[Object.values(M).find((m) => PLAY19[m]?.soils?.some((s) => s.id === id))].soils.find((s) => s.id === id), home = (map, id) => PLAY19[map].seeds.find((s) => s.id === id).home;
const out = {};

// ───── 育つ道: 1人 ─────
{
  const [w, [a]] = await crowd(1), S = soil('t1a'), l = [a]; await put(w, l, M.t1, home(M.t1, 't1h')[0], home(M.t1, 't1h')[1] + 1);
  await use(w, l, a, ...home(M.t1, 't1h')); assert.equal(st(w, a).seeds.bag, 't1h'); await put(w, l, M.t1, S.a[0], S.a[1] + 1); await use(w, l, a, ...S.a); assert.equal(st(w, a).seeds.at.t1h, 't1a'); assert.ok(w.hasFlagFn(a.s)('@s19:t1a')); assert.ok(w.hasFlagFn(a.s)('@g19:t1a:h:a')); assert.equal(w.hasFlagFn(a.s)('@s19:t1b'), false);
  for (let y = 28; y >= 22; y--) { walk(a, 22.5, y + 0.5); await step(w, l); assert.equal(at(a)[1], y, 'つるの 橋を 渡る'); }
  await use(w, l, a, ...S.b); assert.equal(st(w, a).seeds.bag, 't1h', '向こうからも 抜ける'); safe(w, a, '抜いた 後'); assert.ok(isBlocked(MAPS[M.t1], 22, 26, w.hasFlagFn(a.s)));
  // 合わない 所: 育つが、渡れない
  await put(w, l, M.t1, 15, 16); await use(w, l, a, 15, 15); assert.ok(said(a, '届かない')); assert.ok(!w.hasFlagFn(a.s)('@s19:t1b')); assert.ok(w.hasFlagFn(a.s)('@g19:t1b:h')); await use(w, l, a, 15, 15); assert.equal(st(w, a).seeds.bag, 't1h');
  // 遠い 土・水の 向こうの 土には 手が とどかない
  await put(w, l, M.t1, 22, 29); a.s.y = 28.5; const was = JSON.stringify(st(w, a)); look(a, 22, 26); await quiet(w, l); assert.equal(JSON.stringify(st(w, a)), was);
  out.tane = true;
}
// ───── ふうせん草: 1人が 跳ぶ・ついて行く 家族も ─────
{
  const [w, l] = await crowd(2), [a, b] = l; w.play19.set(w, a.s, M.t1, { seeds: { bag: '', at: { t1h: 't1a', t1f: 't1b' } } }); b.s.follow = true; await put(w, l, M.t1, 15, 16); walk(a, 15.5, 15.6); await step(w, l, 2);
  assert.ok(a.msgs.some((m) => m.t === 'sail18' && m.k === 'hop')); assert.deepEqual(at(a), [15, 8]); assert.ok(at(b)[1] < 11, 'ついて行く 家族も'); await step(w, l, 60); assert.deepEqual(at(a), [15, 8], '着いた 所で、また 跳ばない'); safe(w, a, 'hop'); safe(w, b, 'hop');
}
// ───── はなれて いる 時に 抜く・つるの 上に 人 ─────
{
  const [w, l] = await crowd(4), [a, b, c, d] = l; const S = soil('t1a'); w.play19.set(w, a.s, M.t1, { seeds: { bag: '', at: { t1h: 't1a', t1f: 't1b' } } });
  await put(w, [a], M.t1, 22, 22); await put(w, [b], M.t1, 22, 26); await put(w, [c], M.t1, 23, 36); await put(w, [d], M.t1, 20, 8); await use(w, l, a, ...S.b); assert.ok(said(a, 'まだ、乗っている')); assert.equal(st(w, a).seeds.bag, ''); assert.deepEqual(at(b), [22, 26]);
  await put(w, [b], M.t1, 24, 20); await use(w, l, a, ...S.b); assert.equal(st(w, a).seeds.bag, 't1h'); await step(w, l, 3); for (const q of l) safe(w, q, 'はなれて いる 時に 抜いた');
  // 手伝いの 家族が 取っても 植えても よい（袋は 1つ）
  await put(w, [c], M.t1, 22, 22); await use(w, l, c, ...S.b); assert.equal(st(w, a).seeds.at.t1h, 't1a'); assert.equal(st(w, c), st(w, d));
  // つるの 上で 切れた 人: 抜ける。もどると、家族の そばに いる
  await put(w, [b], M.t1, 22, 26); w.disconnect(b.s, b.conn); await use(w, [a, c, d], c, ...S.b); assert.equal(st(w, a).seeds.bag, 't1h', '切れた 人は 待たない'); const n = new Bot(w, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); await step(w, [a, c, d, n], 3); safe(w, n, 'もどって 来た 人');
}
// ───── サーバーを 入れ直した 時: どの 立てる 所でも、帰れる 置き方に なる ─────
{
  const [w, l] = await crowd(2), [a, b] = l;
  for (const [map, spots] of [[M.t1, [P[M.t1].back, { x: 20, y: 20 }, { x: 22, y: 26 }, { x: 34, y: 18 }]], [M.t2, [P[M.t2].back, { x: 5, y: 12 }]], [M.t3, [P[M.t3].bossStart, { x: 8, y: 18 }, { x: 34, y: 30 }]], [M.a1, [P[M.a1].back, P[M.a1].hashira, { x: 22, y: 12 }]], [M.a2, [P[M.a2].back, { x: 9, y: 14 }, { x: 38, y: 27 }]], [M.a3, [P[M.a3].bossStart, { x: 14, y: 12 }, { x: 22, y: 32 }]]])
    for (const p of spots) for (const both of [false, true]) {
      w.play19s = new Map(); await put(w, [b], M.dock, 12, 10); w.play19s = new Map(); a.s.map = map; a.s.x = p.x + 0.5; a.s.y = p.y + 0.5; if (both) { b.s.map = map; b.s.x = P[map].arrive.x + 0.5; b.s.y = P[map].arrive.y + 0.5; } await step(w, l, 4); safe(w, a, `入れ直し ${map}`); if (both) safe(w, b, `入れ直し 2人 ${map}`); assert.equal(a.s.map, map);
    }
}
// ───── 葉の 舟 ─────
{
  const [w, l] = await crowd(4), [a, b, c, d] = l, run = PLAY19[M.a1].runs[0], [dx, dy] = run.dock; await put(w, [a, b, c], M.a1, dx - 1, dy - 1); await put(w, [d], M.a1, 10, 16);
  // 何も 選ばない: 板の 今の 向き（はじめは 右）。はなれた 人は 乗らない
  await use(w, l, a, dx, dy); await step(w, l, 1); assert.ok(a.s.ride19 && b.s.ride19 && c.s.ride19 && !d.s.ride19); walk(a, 22.5, 7.5); assert.ok(a.s.ride19); const snap = () => a.msgs.filter((m) => m.t === 'snap').at(-1).sc19; await step(w, l, 3); assert.equal(snap().r.m.length, 3);
  // 最後に 入れた 人の 方へ・おそすぎる 物は 聞かない
  a.send({ t: 'c19', k: 'side', j: 'a1j', d: 'R' }); c.send({ t: 'c19', k: 'side', j: 'a1j', d: 'L' }); d.send({ t: 'c19', k: 'side', j: 'a1j', d: 'R' }); b.send({ t: 'c19', k: 'side', j: 'ない', d: 'L' }); await step(w, l, 3); assert.equal(snap().r.p.a1j, 'L');
  w.disconnect(b.s, b.conn); await step(w, l, 200); assert.ok(!a.s.ride19); assert.equal(st(w, a).boards.a1j, 'L'); assert.ok(w.hasFlagFn(a.s)('@w19:a1R') && !w.hasFlagFn(a.s)('@w19:a1L')); for (const q of [a, c, d]) safe(w, q, '舟の 後'); assert.ok(at(a)[1] >= 31 && at(a)[0] < 20, '左の 下に 着く'); assert.ok(at(b)[1] >= 31, '切れた 人も 終点に');
  // 干上がった 水路に いる 人の 所へ 水が 来る → 岸へ
  await put(w, [d], M.a1, 29, 24); await put(w, [a], M.a1, dx, dy); await use(w, [a, c, d], a, dx, dy); await step(w, [a, c, d], 2); a.send({ t: 'c19', k: 'side', j: 'a1j', d: 'R' }); await step(w, [a, c, d], 200); assert.equal(st(w, a).boards.a1j, 'R'); safe(w, d, '水が 来た'); assert.ok(!at(d).every((v, i) => v === [29, 24][i])); assert.ok(said(d, '岸へ') || said(d, '家族の所へ'));
  // 流れて いる 間に サーバーが 落ちた: 居場所は 岸
  await put(w, [a], M.a1, dx, dy); await use(w, [a, c, d], a, dx, dy); await step(w, [a, c, d], 10); assert.ok(a.s.ride19); assert.ok(!isBlocked(MAPS[M.a1], ...at(a), () => false), 'セーブに のる 所は、いつも 岸');
}
// 2つの 分かれ道・段から 下りる・上の 段
{
  const [w, l] = await crowd(1), [a] = l; await put(w, l, M.a2, 22, 8); await use(w, l, a, 22, 9); /* 画面は「向いて いる マス」を 送る: 乗り場に 立って、舟（水）を 向いて いても 乗れる */ await step(w, l, 1); assert.ok(a.s.ride19); a.send({ t: 'c19', k: 'side', j: 'a2k', d: 'R' }); await step(w, l, 260); assert.deepEqual(at(a), PLAY19[M.a2].runs[0].arms.a2R.land); safe(w, a, 'a2'); await put(w, l, M.a2, 36, 28); walk(a, 36.5, 29.5); await step(w, l, 3); assert.deepEqual(at(a), [35, 37]); safe(w, a, '下りた');
}
// ───── 根の 海の 舟: 同じ 舟 ─────
{
  const [w, l] = await crowd(4), [a, b, c, d] = l, A = P[M.sea].arrive; await put(w, [a, b], M.sea, A.x, A.y); const row = async (q, dx, dy, n) => { for (let i = 0; i < n; i++) { walk(q, q.s.x + dx * 0.35, q.s.y + dy * 0.35); await step(w, l, 1); } };
  await row(a, 0, -1, 10); assert.equal(a.s.x, b.s.x); assert.equal(a.s.y, b.s.y); const y0 = a.s.y; walk(b, b.s.x + 0.3, b.s.y); await step(w, l, 1); assert.equal(a.s.x, b.s.x); assert.ok(Math.abs(a.s.x - A.x - 0.5) < 0.01, 'こいで いる 人が いる 間は、ほかの 人は 動かせない');
  // 後から 来た 人は、舟の 中に
  w.placeSession(c.s, M.sea, A.x + 0.5, A.y + 0.5, 'up', true); await step(w, l, 2); assert.equal(c.s.y, y0);
  // こぐ 人が 止まる・切れる → ほかの 人が こげる
  await step(w, l, Math.ceil(SEA19.idle / 50) + 4); await row(b, 1, 0, 4); assert.ok(a.s.x > A.x + 1); assert.equal(a.s.x, c.s.x); w.disconnect(b.s, b.conn); await row(a, 1, 0, 3); assert.equal(a.s.x, b.s.x, '切れた 人も、舟の 中');
  // もや: 後ろを 向いて もどる
  a.s.x = b.s.x = c.s.x = 47.5; w.play19s.get(a.s.char.id).sea.x = 47.5; w.play19s.get(a.s.char.id).sea.y = 19.5; await step(w, l, 1); for (let i = 0; i < 12 && !said(a, 'もやの中で'); i++) await row(a, 0, -1, 1); assert.ok(a.s.y >= 19.9 && !MAPS[M.sea].moya19.has(Math.floor(a.s.y) * 96 + 47)); assert.ok(said(a, 'もやの中で') && said(c, 'もやの中で')); assert.equal(a.s.y, c.s.y);
  // 島に 着く: 全員が 上がる（切れて いる 人も）。後で 舟に もどる
  const T = P[M.sea].taneBack, sea = w.play19s.get(a.s.char.id).sea; await step(w, l, 30); sea.x = T.x + 0.5; sea.y = T.y + 0.5; await step(w, l, 1); await row(c, 0, -1, 8); for (const q of [a, b, c]) assert.equal(q.s.map, M.t1, q.name); await step(w, l, 3); for (const q of [a, c]) safe(w, q, '上がった'); assert.ok(!w.play19s.get(a.s.char.id).sea, '舟だけが 海に 残らない');
  // 入れ直し: 海の 上に いた 人は、そこの 舟から
  await put(w, [a, c], M.sea, 60, 50); w.play19s = new Map(); await step(w, l, 2); assert.deepEqual(at(a), [60, 50]); await row(c, 0, 1, 3); assert.equal(a.s.y, c.s.y); assert.ok(a.s.y > 51);
}
console.log(JSON.stringify({ ok: true, ...out })); process.exit(0);
