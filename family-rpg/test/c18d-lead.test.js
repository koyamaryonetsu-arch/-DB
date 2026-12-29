// 第6部 第1章 第4幕: 前を 歩く フウラは、いつも 家族の 先に いる（1階〜3階と 幹。枝を 呼んで 登った 後・階を 移った 後・切れて もどった 後・戦いの 後）※ ネタバレ注意
//   白い 枝は、フウラが 降りると もどる。家族が 登った 後に、下に のこった まま に ならない（world/c18d-play.js の stopAt）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { fixedWorld, place } from './c9a-play.js';
import { step, joinParty, pathTo } from './qb-helpers.js';
import { cut, back } from './c18d-story.mjs';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { T } from '../public/js/shared/tiles.js';
import { track18 } from '../public/js/shared/c18d-rules.js';
import { play18dSnap, spots18, PLAY18D } from '../public/js/shared/world/c18d-play.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B_LINE } from '../public/js/shared/maps/c18b-flags.js';
import { C18C_LINE } from '../public/js/shared/maps/c18c-flags.js';
import { C18D as C, C18D_MAP as W, PART6_C18D_OPEN } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK as K } from '../public/js/shared/maps/c18d-names.js';

const TOLD = [...C18A_LINE, ...C18B_LINE, ...C18C_LINE, C.start, K.ha, K.hb, K.hc, C.doors, K.shut, C.told, K.mori, K.perch, K.two, K.eda, K.seat, K.raft, K.hit], NEST = [...TOLD, C.kari, C.nest, K.b1, K.b3, K.b5, K.b6, K.eight, K.ha1, K.words, K.tsugi];
const fu = (q) => play18dSnap(q.world, q.s)?.fu || null, opt = { skip: !PART6_C18D_OPEN, timeout: 600000 };
const settle = (w, l, n = 90) => step(w, l, n); // 9秒: 着いて、振り向く まで
const last = (q, t) => { const l = spots18(MAPS[q.s.map], t); return l.lastIndexOf(true) / 4; }; // 待って よい、いちばん 先
const ahead = (q, t, what, slack = 1) => { const f = fu(q), me = t.near(q.s.x, q.s.y); assert.ok(f, `${what} いない`); const at = t.near(f[0], f[1]); assert.ok(at.d < 0.8, `${what} 道の 外 ${f}`); assert.ok(at.p >= Math.min(last(q, t) - 0.7, me.p + slack), `${what} 家族 ${q.s.x},${q.s.y}（${me.p}） フウラ ${f}（${at.p}）`); assert.equal(f[4], 0, `${what} 止まって いる`); assert.ok(['furi', ''].includes(f[3]), `${what} 立って いる`); };
// 絵（よこ 3マス・上へ 3マス）が、はしご・出口・宝箱に かからない・枝の 上に いない
const clear = (q, what) => { const f = fu(q), m = MAPS[q.s.map], over = (x, y, h = 1) => x < f[0] + 1.35 && x + 1 > f[0] - 1.35 && y < f[1] + 0.15 && y + h > f[1] - 2.95; const hit = [...m.warps.filter((e) => over(e.x, e.y, 2)), ...(m.chests || []).filter((e) => over(e.x, e.y)), ...(m.branch18 || []).filter((b) => f[0] >= b.x && f[0] < b.x + b.w && f[1] >= b.y && f[1] < b.y + b.h)]; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.tiles[y * m.w + x] === T.C18D_LADDER && over(x, y)) hit.push(['はしご', x, y]);
  assert.deepEqual(hit.slice(0, 2).map((e) => e.to ? ['出口', e.x, e.y] : e.id ? [e.id, e.x, e.y] : e), [], `${what} かくさない 所で 待つ ${f}`); };
const put = async (l, map, x, y) => { for (const q of l) { q.world.placeSession(q.s, map, x, y, 'up', true); q.s.repelUntil = 1e15; } await step(l[0].world, l); };

test('フウラの 道は、歩ける 所と 枝の 上だけ（岩や 壁の 上に 立たない）・黒い 枝と 道の 枝を ちゃんと 通る', opt, () => {
  for (const id of [W.n1, W.n2, W.n3, W.t1, W.t2]) { const m = MAPS[id], bs = m.branch18 || [], on = (b, x, y) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h, hit = new Set();
    for (const l of [m.lead18, m.lead18b && [...m.lead18, ...m.lead18b]].filter(Boolean)) { const t = track18(l); for (let p = 0; p <= t.len; p += 0.25) { const q = t.at(p), x = Math.floor(q.x), y = Math.floor(q.y), b = bs.find((e) => on(e, x, y)); if (b) hit.add(b.id); assert.ok(b || !isBlocked(m, x, y, () => true), `${id} ${x},${y}`); } }
    for (const b of bs) if (b.c === 'k') assert.ok(hit.has(b.id), `${id} 枝 ${b.id}`); }
});

for (const [name, map, flags] of [['1階', W.n1, TOLD], ['2階', W.n2, TOLD], ['3階', W.n3, TOLD], ['幹 1階', W.t1, NEST], ['幹 2階', W.t2, NEST]]) test(`${name}: 道を 進む 間、いつも 先で 待って いる`, opt, async () => {
  const w = fixedWorld(18471), a = await person(w, 'ソラ', flags), b = await person(w, 'ママ', flags); await joinParty(w, a, b); const l = [a, b], m = MAPS[map], t = track18(m.lead18), called = new Set();
  const all = m.branch18 || [], onTrack = (b0) => { for (let p = 0; p <= t.len; p += 0.5) { const q = t.at(p); if (q.x >= b0.x && q.x <= b0.x + 2 && q.y >= b0.y && q.y <= b0.y + b0.h) return p; } return null; };
  for (let p = 0; p <= t.len; p += 1) {
    const up = all.find((q) => !called.has(q.id) && onTrack(q) !== null && onTrack(q) - 2 <= p); // 枝の 手前: 呼んで、下がるのを 待つ
    if (up) {
      const before = t.at(Math.max(0, onTrack(up) - 2)); await put(l, map, before.x, before.y); await settle(w, l); const f0 = fu(a); assert.ok(t.near(f0[0], f0[1]).p <= onTrack(up), `${name} 上がって いる 枝 ${up.id} の 手前で 待つ`);
      assert.ok(PLAY18D.call(w, a.s, up.id)); called.add(up.id); for (let i = 0; i < 120 && !PLAY18D.down(w, a.s, up.id); i++) await step(w, l); assert.ok(PLAY18D.down(w, a.s, up.id), `${name} 枝 ${up.id} が 下がる`); assert.equal(fu(a)[3], 'eda');
      p = onTrack(up) + up.h + 3; const q = t.at(p); await put(l, map, q.x, q.y); await settle(w, l, 130); ahead(a, t, `${name} 枝 ${up.id} の 上`); continue;
    }
    const q = t.at(p); await put(l, map, q.x, q.y); await settle(w, l); clear(a, `${name} ${p}`); if (all.some((b0) => !called.has(b0.id) && onTrack(b0) !== null && onTrack(b0) - 2 <= p + 4.5)) { assert.ok(fu(a)); continue; } ahead(a, t, `${name} ${p}`);
  }
  assert.deepEqual(fu(a), fu(b), '家族 2人に 同じ 所');
});

test('1人だけ 先に 上へ 行っても・切れて もどっても・階を 移っても、正しい 所に いる', opt, async () => {
  const w = fixedWorld(18472); let a = await person(w, 'ソラ', TOLD), b = await person(w, 'ママ', TOLD); await joinParty(w, a, b); const m = MAPS[W.n2], t = track18(m.lead18);
  await put([a, b], W.n2, 23.5, 41.5); await settle(w, [a, b]); assert.ok(PLAY18D.call(w, a.s, 4)); for (let i = 0; i < 150 && !PLAY18D.down(w, a.s, 4); i++) await step(w, [a, b]);
  await put([a], W.n2, 16.5, 25.5); await settle(w, [a, b], 60); assert.ok(PLAY18D.down(w, b.s, 4) || t.near(fu(a)[0], fu(a)[1]).p > t.near(16.5, 25.5).p, '下に 人が いても、フウラは 下で 止まった まま に ならない');
  assert.ok(PLAY18D.call(w, b.s, 4)); for (let i = 0; i < 150 && !PLAY18D.down(w, b.s, 4); i++) await step(w, [a, b]); assert.ok(PLAY18D.down(w, b.s, 4), '下の 人が 呼び直せる'); await put([b], W.n2, 16.8, 25.2); await settle(w, [a, b], 130); ahead(a, t, '2人とも 上');
  cut(a); await step(w, [b], 20); a = await back(a); a.s.repelUntil = 1e15; await settle(w, [a, b], 60); ahead(a, t, '切れて もどった');
  await put([a, b], W.n3, 20.5, 48.5); await settle(w, [a, b]); ahead(a, track18(MAPS[W.n3].lead18), '3階へ'); await put([a, b], W.n2, 23.5, 41.5); await settle(w, [a, b]); assert.ok(fu(a)[1] > 33, `2階へ もどると、入口の 近く ${fu(a)}`);
});
