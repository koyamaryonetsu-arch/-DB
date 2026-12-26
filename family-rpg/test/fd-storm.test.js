// おいかけっこの森 ★5「あらしの森」（world/qv-scenes-fd-storm.js・画面へ 送る 形・ごほうび）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LIST, FD_ROOMS, pickRooms, markClear, openStar, starsOf } from '../public/js/shared/data/family-dungeon.js';
import { FD_LIFE, FD_NIGHT_PRIZES, FD_TITLES } from '../public/js/shared/data/fd-night.js';
import { FD_MAPS_STORM, FD_STORM_RIDE } from '../public/js/shared/data/fd-storm.js';
import { VEHICLES } from '../public/js/shared/data/vehicles.js';
import { FD_ROOM } from '../public/js/shared/maps/family-dungeon.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { screenOld } from '../public/js/shared/screen-maps.js';
import { sceneSnap } from '../public/js/shared/world/qv-scenes.js';
import { midOf, cellOf, reach, FT, FUTA } from '../public/js/shared/world/qv-scenes-fd-storm.js';
import { turnOnly, dirOf } from '../public/js/client/turn-only.js';
import { startFdRun, fdPrize, putAt } from '../public/js/shared/world/family-dungeon.js';
import { qvScreen } from '../public/js/shared/data/quests-v2.js';
import { makeRng } from '../public/js/shared/rng.js';
import { playRun, crew, sceneOf, tick } from './famdun-play.js';

const D = FD_LIST[0], OPEN = starsOf(D) > 4, drop = (p, b) => { p.world.disconnect(b.s, b.s.conn); b.gone = true; }, V = 4.6;
async function room(seed, n, id) { const { world, bots } = await crew(seed, n, 177), run = startFdRun(world, bots.map((b) => b.s), 'chase', 5), key = { michi: 'mi', kuzure: 'kz' }[id]; run.st.list = [id, 'sync', 'quiz']; run.st.room = id; bots.forEach((b, i) => putAt(world, b.s, b.s.map, FD_ROOM[id], i)); for (let i = 0; i < 100 && !run.st[key]; i++) await tick(world, bots); return { world, bots, run, o: run.st[key], g: sceneOf(world, bots[0]), R: FD_ROOM[id] }; }

test('部屋えらび: ★5は 8種類から 3つ。あらしの 部屋が かならず 1つ（★4までは 出ない）', { skip: !OPEN }, () => {
  const rng = makeRng(9), storm = ['michi', 'kuzure'], seen = new Set(); assert.equal(Object.keys(FD_ROOMS).length, 8);
  for (const star of [1, 2, 3, 4]) for (let i = 0; i < 40; i++) assert.ok(!pickRooms(star, new Set(), () => rng.next()).some((r) => storm.includes(r)));
  for (let i = 0; i < 120; i++) { const l = pickRooms(5, new Set(), () => rng.next()); assert.ok(l.length === 3 && new Set(l).size === 3 && l.some((r) => storm.includes(r))); l.forEach((r) => seen.add(r)); }
  assert.equal(seen.size, 8);
});
test('あらしの 部屋: 1人・2人・5人の どの 人数でも おわる', { skip: !OPEN }, async () => {
  for (const id of ['michi', 'kuzure']) for (const n of [1, 2, 5]) {
    let ok = false; await playRun(500 + n, n, { star: 5, skill: 0.9, speed: V, rooms: [id], maxMin: 5, on: async (p, k, ph) => { p.run.st.life = 2; if (ph === 'chase' && !ok) { ok = true; p.run.hall = { ph: 'chest' }; } } });
    assert.ok(ok, `${id} ${n}人`);
  }
});
test('道案内: 正しい 道は 案内役の 画面にだけ 送る。通った 床と 穴は みんなに 見える。案内役の カメラは 先頭の 人', { skip: !OPEN }, async () => {
  const { world, bots, o, g } = await room(31, 3, 'michi'), G = g.st.mi, boss = bots.find((b) => b.s.id === o.who), other = bots.find((b) => b !== boss);
  assert.ok(boss); assert.match(sceneSnap(world, boss.s).gr[3], /1/); assert.doesNotMatch(sceneSnap(world, other.s).gr[3], /1/); assert.ok(!JSON.stringify(sceneSnap(world, other.s)).includes('way'));
  assert.equal(sceneSnap(world, boss.s).c[2], 2); assert.notEqual(sceneSnap(world, other.s).c?.[2], 2);
  const box = { x: FD_ROOM.michi.x + 2, y: FD_ROOM.michi.y + 4, w: 5, h: 8 }, step = async (c) => { const m = midOf(box, c); world.placeSession(other.s, other.s.map, m.x, m.y, 'up', true); assert.equal(cellOf(box, other.s), c); await tick(world, bots, 1); };
  await step(o.way[0]); assert.ok(o.on.includes(o.way[0])); for (const b of bots) assert.match(sceneSnap(world, b.s).gr[3], /2/);
  const bad = Array.from({ length: 5 }, (_, i) => 35 + i).find((c) => !o.way.includes(c)); await step(bad);
  assert.equal(o.slip, 1); assert.ok(o.hole.includes(bad)); assert.ok(other.s.y > box.y + 16, '入口へ もどる'); for (const b of bots) assert.match(sceneSnap(world, b.s).gr[3], /4/); void G;
});
const T5 = () => { const T = FD_ROOM.michi; return { x: T.x + T.tower[0], y: T.y + T.tower[1] }; }, inT = (s) => Math.hypot(s.x - T5().x, s.y - T5().y) < 0.1, nearT = (s) => Math.hypot(s.x - T5().x, s.y - T5().y) < 2.4;
const cut = (world, b, how) => { if (how === 'away') { b.s.away = true; b.s.awayAt = world.now(); } else { b.s.hidden = true; b.s.hiddenAt = world.now(); } }, home = (b) => { b.s.away = b.s.hidden = false; }; // 切れた・画面を 閉じた ／ もどった
for (const how of ['away', 'hidden']) test(`道案内: 案内役が 短く ${how === 'away' ? '切れても' : '画面を 閉じても'}（6秒まで）役は そのまま。時間は 止まり、もどったら 続き`, { skip: !OPEN }, async () => {
  for (const n of [2, 3, 5]) { const { world, bots, o } = await room(40 + n, n, 'michi'), a = bots.find((b) => b.s.id === o.who), who = o.who; cut(world, a, how); await tick(world, bots, 1); const left = o.left; await tick(world, bots, 80); assert.equal(o.who, who); assert.ok(!o.solo && left - o.left < 200); home(a); await tick(world, bots, 40); assert.ok(o.who === who && inT(a.s) && o.left < left - 1000); }
});
for (const how of ['away', 'hidden']) for (const n of [2, 3, 4]) test(`道案内: 案内役が 長く いなくて もどっても、見はり台に 閉じこめられず、${n}人とも 渡り切れる（${how}）`, { skip: !OPEN }, async () => {
  let at = 0, back = 0, done = false, bad = 0, first = null, who2 = null; const life = [];
  await playRun(560 + n, n, { star: 5, skill: 0.95, speed: V, rooms: ['michi', 'quiz'], maxMin: 4, on: async (p, k, ph) => {
    const o = p.run.st.mi; if (ph !== 'michi') { if (o) { done = true; p.run.hall = { ph: 'chest' }; } return; } if (!o) return; life.push(p.run.st.life);
    if (!at && o.on.length > 3) { at = k; first = p.bots.find((b) => b.s.id === o.who); cut(p.world, first, how); }
    if (at && !back && k - at > 160) { back = k; who2 = o.who; assert.ok(o.who !== first.s.id && (n > 2 ? o.who : o.solo)); home(first); }
    for (const b of p.bots) if (b.s.id !== o.who && nearT(b.s) && k % 2) bad++;
    if (o.who) assert.ok(k < 3 || nearT(p.bots.find((b) => b.s.id === o.who).s));
  } });
  assert.ok(done && back, '終わる'); assert.equal(bad, 0, '案内役でない 人が 見はり台に いない'); assert.equal(Math.min(...life), 2, 'ハートは へらない'); void who2;
});
test('道案内: 渡り終えた 人が 次の 案内役に なれる。歩く 人が 切れて もどっても 続く。1人だけなら 道が 見え、もどったら また 案内役が 付く', { skip: !OPEN }, async () => {
  const { world, bots, o } = await room(47, 3, 'michi'), a = bots.find((b) => b.s.id === o.who), [b, c] = bots.filter((x) => x !== a), G = { x: FD_ROOM.michi.x + 2, y: FD_ROOM.michi.y + 4 };
  world.placeSession(b.s, b.s.map, G.x + 5, G.y - 1.4, 'up', true); await tick(world, bots, 1); assert.ok(o.out[b.s.id]);
  cut(world, a, 'away'); await tick(world, bots, 130); assert.ok(o.who === b.s.id && inT(b.s) && !o.solo); assert.ok(!nearT(a.s)); // 渡り終えた 人が 見はり台へ
  home(a); await tick(world, bots, 5); assert.ok(o.who === b.s.id && !nearT(a.s)); for (const x of [a, c]) assert.doesNotMatch(sceneSnap(world, x.s).gr[3], /1/);
  cut(world, b, 'hidden'); await tick(world, bots, 130); home(b); await tick(world, bots, 2); assert.ok(o.who !== b.s.id && !nearT(b.s) && b.s.y < G.y, '渡り終えた 人は 向こう岸へ');
  cut(world, b, 'away'); cut(world, a, 'away'); await tick(world, bots, 130); assert.ok(o.solo && !o.who); assert.match(sceneSnap(world, c.s).gr[3], /1/); assert.ok(!nearT(c.s));
  home(a); await tick(world, bots, 2); assert.ok(o.who && !o.solo, 'もどったら また 案内役'); const w = [a, c].find((x) => x.s.id !== o.who); assert.doesNotMatch(sceneSnap(world, w.s).gr[3], /1/);
});
test('道案内: 矢印は 案内役が 向きを 入れる たびに 出る（同じ 向きでも・歩かない）。0.3秒より 早い 連打は まとめる', { skip: !OPEN }, async () => {
  const { world, bots, o } = await room(48, 2, 'michi'), a = bots.find((b) => b.s.id === o.who), w = bots.find((b) => b !== a), ar = () => sceneSnap(world, w.s).o.filter((q) => /^ar/.test(q[0])), press = (dir) => a.send({ t: 'move', x: a.s.x, y: a.s.y, dir, moving: false, turn: 1, seq: a.s.posSeq });
  await tick(world, bots, 10); assert.equal(ar().length, 0); assert.equal(sceneSnap(world, a.s).h.tn, 1); assert.ok(!sceneSnap(world, w.s).h.tn);
  for (let i = 0; i < 6; i++) { press('up'); await tick(world, bots, 2); assert.equal(ar().length, 1, `${i + 1}回目`); assert.match(ar()[0][1], /_up$/); await tick(world, bots, 90); assert.equal(ar().length, 0); assert.ok(inT(a.s)); }
  press('left'); await tick(world, bots, 1); const n = o.no; press('left'); press('right'); await tick(world, bots, 2); assert.equal(o.no, n); await tick(world, bots, 8); assert.equal(o.no, n + 1); assert.match(ar()[0][1], /_right$/);
  { const m = midOf({ x: FD_ROOM.michi.x + 2, y: FD_ROOM.michi.y + 4, w: 5, h: 8 }, o.way[0]); world.placeSession(w.s, w.s.map, m.x, m.y, 'up', true); await tick(world, bots, 1); assert.equal(ar().length, 0, '進むと 消える'); press('right'); await tick(world, bots, 10); assert.equal(ar().length, 0, 'すぐ後に とどいた 分は 前の 床への 合図'); press('up'); await tick(world, bots, 2); assert.equal(ar().length, 1); }
  a.send({ t: 'move', x: a.s.x + 1, y: a.s.y, dir: 'right', moving: true, seq: a.s.posSeq }); await tick(world, bots, 2); assert.ok(inT(a.s), '歩いても まん中へ もどる');
});
test('向きだけの 入れ方: スティック・キーの 1回ごとに 1つ 送る。入れたままは 1回・連打は 間を あける・ななめで ぶれない', () => {
  const sent = [], f = { qs: { id: 'x', h: { tn: 1 } }, me: { x: 1, y: 2, dir: 'down' }, time: 0, game: { posSeq: 3, net: { send: (m) => sent.push(m) } } }, go = (x, y, ms = 50) => { f.time += ms; return turnOnly(f, { canMove: true }, x, y); };
  assert.ok(go(0, -1)); for (let i = 0; i < 30; i++) go(0, -1); assert.equal(sent.length, 1); go(0, 0); go(0, -1); assert.equal(sent.length, 2); assert.deepEqual([sent[1].dir, sent[1].turn, sent[1].moving, sent[1].x], ['up', 1, false, 1]);
  go(0, 0); go(1, 0); assert.equal(sent.length, 2); go(1, 0, 300); assert.equal(sent.length, 3); assert.equal(sent[2].dir, 'right'); for (const [x, y] of [[0.7, 0.72], [0.72, 0.7], [0.68, 0.74]]) go(x, y, 400); assert.equal(sent.length, 3);
  assert.equal(dirOf(0.2, 0), ''); f.qs.h.tn = 0; assert.equal(go(1, 0), false);
});
test('止まれ！: 切れて いた 間に 荷車が 来ても、もどった 人は 入口へ（荷車の 中に 立たない）。画面を 閉じた 人は じゃまに ならない', { skip: !OPEN }, async () => {
  const { world, bots } = await crew(49, 3, 177), run = startFdRun(world, bots.map((b) => b.s), 'chase', 5); run.st.list = ['tomare', 'sync', 'quiz']; run.st.room = 'tomare'; bots.forEach((b, i) => putAt(world, b.s, b.s.map, FD_ROOM.tomare, i)); for (let i = 0; i < 100 && !run.st.tm; i++) await tick(world, bots);
  const o = run.st.tm, [a, b, c] = bots, put = (s, x, y) => world.placeSession(s, s.map, x, y, 'up', true); o.ph = 'b'; o.t = 1e9; put(a.s, o.x, o.y - 1.2); put(b.s, o.x - 0.5, o.y + 1); put(c.s, o.x + 0.5, o.y + 1);
  await tick(world, bots, 10); const y0 = o.y; assert.ok(o.wall); cut(world, a, 'hidden'); const y1 = a.s.y; await tick(world, bots, 20); assert.ok(o.y < y0 - 0.3 && !o.wall); o.y = y1 + 0.2; await tick(world, bots, 1); home(a); await tick(world, bots, 2); assert.ok(a.s.y > o.y + 2, '入口へ');
});
test('前の 部屋に 残って いた 人（長く 切れて いた）は、今の 部屋の 入口へ', { skip: !OPEN }, async () => {
  const { world, bots, run } = await room(50, 2, 'kuzure'), s = bots[1].s, R = FD_ROOM.michi; world.placeSession(s, s.map, R.x + 7, R.y + 10, 'up', true); await tick(world, bots, 2); const K = FD_ROOM[run.st.room]; assert.ok(s.x > K.x && s.x < K.x + K.w && s.y > K.y && s.y < K.y + K.h);
});
test('道案内・くずれる床: 床の 境目を まっすぐ 上へ 歩いても 落ちる（すきまは ない）。始まりは 床の まん中。通った 床の はしでは 落ちない', { skip: !OPEN }, async () => {
  for (const id of ['michi', 'kuzure']) { const { bots, R } = await room(51, 5, id); for (const b of bots) if (id !== 'michi' || !nearT(b.s)) assert.ok(Math.abs(((b.s.x - R.x - R.grid[0]) % 2) - 1) < 0.01, `${id} ${b.s.x}`); }
  for (const x of [2, 4, 6, 8]) { const { world, bots, o, R } = await room(52, 2, 'michi'), w = bots.find((b) => b.s.id !== o.who), s = w.s; o.way = [39, 34, 29, 24, 19, 14, 9, 4]; let top = 99; if (x === 8) o.way = o.way.map((c) => c - 4); for (let y = R.y + 21; y > R.y + 2 && !o.slip; y -= 0.23) { world.placeSession(s, s.map, R.x + 2 + x, y, 'up', true); top = y; await tick(world, bots, 1); } assert.equal(o.slip, 1, `境目 ${x}`); assert.ok(top > R.y + 17); }
  const { world, bots, o, R } = await room(53, 2, 'michi'), s = bots.find((b) => b.s.id !== o.who).s, G = { x: R.x + 2, y: R.y + 4, w: 5, h: 8 }; o.way = [37, 32, 27, 22, 17, 12, 7, 2]; const at5 = async (x, y) => { world.placeSession(s, s.map, G.x + x, G.y + y, 'up', true); await tick(world, bots, 1); };
  await at5(5, 15); await at5(6.1, 15); assert.equal(o.slip, 0); await at5(6.4, 15); assert.equal(o.slip, 1);
  { const { world, bots, o } = await room(54, 2, 'kuzure'), K = FD_ROOM.kuzure, s = bots[0].s; for (let i = 0; i < 60 && o.wait > 0; i++) await tick(world, bots); o.q.c = 0; Object.assign(o.q, midOf({ x: K.x + 2, y: K.y + 3, w: 7, h: 6 }, 0), { to: null }); o.look = 9999; world.placeSession(s, s.map, K.x + 2 + 6, K.y + 3 + 6, 'up', true); await tick(world, bots, 1); assert.ok(o.f.some((v) => v > 0), '境目でも ひび'); o.f = o.f.map(() => -1); await tick(world, bots, 1); assert.ok(s.y > K.y + 15, '穴の 境目でも 落ちる'); }
});
test('主: 4人で 3人が 画面を 閉じて いても、起きて いる 1人の さわりで つかまる（起きて いる 4人なら 2人 いる）', { skip: !OPEN }, async () => {
  for (const shut of [3, 0]) {
    const { world, bots, run, g } = await room(430 + shut, 4, 'michi'), R = FD_ROOM.futa; run.st.room = 'futa'; run.st.ph = 'chase'; run.st.t = 1000; FUTA.open(g); bots.forEach((b, i) => world.placeSession(b.s, b.s.map, R.x + 16 + i, R.y + 14, 'up', true)); bots.slice(4 - shut).forEach((b) => { b.s.hidden = true; }); const w = g.st.ku.l[0], s = bots[0].s;
    Object.assign(w, { ph: 'rest', t: 9000, cool: 1e9, x: R.x + 6, y: R.y + 8 }); world.placeSession(s, s.map, w.x + 0.5, w.y, 'left', true); await tick(world, bots, 2); assert.equal(w.held, shut === 3); if (shut) assert.ok(g.st.ku.left > 20000);
  }
});
test('主: 人が 7〜11マス はなれて いる 間は、すみで 行ったり来たり しない（着いたら 人の 方を 見て 待つ。近づくと にげる）', { skip: !OPEN }, async () => {
  const { world, bots, run, g } = await room(440, 2, 'michi'), R = FD_ROOM.futa; run.st.room = 'futa'; run.st.ph = 'chase'; run.st.t = 1000; FUTA.open(g); bots.forEach((b, i) => world.placeSession(b.s, b.s.map, R.x + 10.5 + i * 1.3, R.y + 11.5, 'up', true));
  const l = g.st.ku.l, turn = [0, 0], old = [0, 0]; for (const w of l) Object.assign(w, { ph: 'run', t: 4800 });
  for (let i = 0; i < 100; i++) { const was = l.map((w) => w.x); await tick(world, bots, 1); l.forEach((w, n) => { const d = Math.sign(Math.round((w.x - was[n]) * 50)); if (d && old[n] && d !== old[n]) turn[n]++; if (d) old[n] = d; }); }
  assert.ok(turn.every((n) => n <= 1), `左右の 折り返し ${turn}`);
  const w = l[0], s = bots[0].s; Object.assign(w, { ph: 'run', t: 4800, cool: 1e9 }); world.placeSession(s, s.map, w.x + 4, w.y + 3, 'left', true); const at0 = [w.x, w.y]; await tick(world, bots, 10); assert.ok(Math.hypot(w.x - at0[0], w.y - at0[1]) > 1.5, '近づくと にげる');
});
test('遅い 通信の 人だけ、画面に 見えて いた 所で つかまえられる', () => {
  const p = { x: 10, y: 5, tr: [[0, 6, 5], [300, 7, 5], [600, 8, 5], [900, 9, 5]] }, s = { x: 7, y: 5 }; assert.equal(reach(s, p, 1000), 3); assert.equal(reach({ ...s, rtt: 120 }, p, 1000), 3); assert.equal(reach({ ...s, rtt: 580 }, p, 1000), 0); assert.ok(reach({ ...s, rtt: 5000 }, p, 1000) <= 1);
});
test('くずれる床: 踏んだ 床は ひび → 穴。相手は 残った 床だけを うごき、となりが なくなれば 行き止まり。とどかなく なったら もどる', { skip: !OPEN }, async () => {
  const { world, bots, o, g } = await room(33, 2, 'kuzure'), n0 = o.no; for (let i = 0; i < 60 && o.wait > 0; i++) await tick(world, bots);
  const G = { x: FD_ROOM.kuzure.x + 2, y: FD_ROOM.kuzure.y + 3, w: 7, h: 6 }, far = o.q.c < 21 ? 38 : 3, m = midOf(G, far); world.placeSession(bots[0].s, bots[0].s.map, m.x, m.y, 'up', true); await tick(world, bots, 1); assert.ok(o.f[far] > 0); assert.match(sceneSnap(world, bots[1].s).gr[3], /3/);
  for (let i = 0; i < 25; i++) await tick(world, bots); assert.equal(o.f[far], -1); assert.ok(bots[0].s.y > G.y + 12, '落ちた 人は 入口へ');
  o.f = o.f.map((_, c) => (c === o.q.c ? 0 : -1)); o.q.to = null; const m2 = midOf(G, o.q.c); Object.assign(o.q, m2); o.look = 9999; await tick(world, bots, 2); assert.equal(o.no, n0 + 1, '行き止まり');
  for (let i = 0; i < 80 && o.q.got; i++) await tick(world, bots); for (let i = 0; i < 40 && o.wait > 0; i++) await tick(world, bots); assert.ok(o.f.every((v) => v === 0)); // つぎは 新しい 床
  const c = o.q.c = 24, l = [c - 1, c + 1, c - 7, c + 7]; Object.assign(o.q, midOf(G, c), { to: null }); o.f = o.f.map((_, i) => (i === c || i === c + 1 ? 0 : [...l, c + 2, c - 6, c + 8].includes(i) ? -1 : 0)); o.look = 0; o.wait = 0; const was = o.no; await tick(world, bots, 2); assert.ok(o.f.every((v) => v === 0) && o.no === was, 'とどかない → 床が もどる'); void g;
});
test('主: さわられる 前に 1回 とびのく（つぎまで 間が ある）。90秒を すぎると つかれて おそく なる', { skip: !OPEN }, async () => {
  let leap = 0, n = 0;
  await playRun(542, 2, { star: 5, skill: 0, speed: 0, rooms: ['sync'], maxMin: 3, on: async (p, k, ph) => {
    const st = p.run.st; if (ph === 'sync') { st.sy && (st.ph = 'done'); return; } if (ph !== 'chase' || !st.ku) return; const w = st.ku.l[0]; n++;
    if (n === 2) { w.cool = 0; p.world.placeSession(p.bots[0].s, p.bots[0].s.map, w.x + 1.5, w.y, 'left', true); }
    if (n > 2 && w.ph === 'leap') leap = w.cool;
    if (n > 20) p.run.hall = { ph: 'chest' };
  } });
  assert.ok(leap > 3000, String(leap)); assert.ok(FT.tired >= 60000 && FT.cool > FT.leap + FT.after);
});
test('主: 1ぴき つかまえると 12秒。間に合わないと 2ひきとも もどり、ハートが 1つ へる。両方で 戦いへ（2体）', { skip: !OPEN }, async () => {
  let step = 0, left = 0, foes = 0; const seen = [];
  await playRun(541, 3, { star: 5, skill: 0, speed: 0, rooms: ['sync'], maxMin: 6, on: async (p, k, ph) => {
    const st = p.run.st; if (ph === 'sync') { st.sy && (st.ph = 'done'); return; } if (ph !== 'chase' && ph !== 'fight') return; if (step < 3) st.life ||= 2;
    const put = (b, w) => { w.cool = 1e9; p.world.placeSession(b.s, b.s.map, w.x, w.y, 'up', true); }; // cool … とびのいた すぐ後（つかまえられる 間）
    if (step === 0 && st.ku) { step = 1; st.guard = 0; put(p.bots[0], st.ku.l[0]); return; }
    if (step === 1 && st.ku.l[0].held) { step = 2; seen.push(Math.round(st.ku.left / 1000)); st.ku.left = 40; st.guard = 0; const E = FD_ROOM.futa; for (const b of p.bots) p.world.placeSession(b.s, b.s.map, E.x + 12.5, E.y + 15.5, 'up', true); st.ku.l[1].x = E.x + 3; st.ku.l[1].y = E.y + 3; return; }
    if (step === 2 && !st.ku.l[0].held) { step = 3; left = st.life; put(p.bots[0], st.ku.l[0]); return; }
    if (step === 3 && st.ku.l[0].held && ph === 'chase') { put(p.bots[1], st.ku.l[1]); return; }
    if (step === 3 && ph === 'chase' && !st.ku.l[0].held) { put(p.bots[0], st.ku.l[0]); return; }
    if (ph === 'fight') { const c = [...p.world.battles.values()][0]; if (c) { foes = c.battle.enemies.length; p.run.hall = { ph: 'chest' }; } }
  } });
  assert.deepEqual([step, seen[0], left, foes], [3, 12, 1, 2]);
});
test('ごほうび: ★5の 初めての クリアで、かぶと・称号・乗り物（1回だけ。乗り物は だれでも 乗れて 売り物では ない）。★4までの 画面は 入れない', { skip: !OPEN }, async () => {
  const { world, bots } = await crew(34, 2, 177), s = bots[0].s, it = FD_NIGHT_PRIZES[5]; assert.equal(ITEMS[it].src, 'fdf'); assert.ok(VEHICLES[FD_STORM_RIDE].gift && !VEHICLES[FD_STORM_RIDE].jobs.length); assert.equal(FD_LIFE[5], 2);
  markClear(s.char, D, 4); assert.equal(openStar([s.char], D), 5); assert.ok(!fdPrize(world, s, 4, 1, 'chase').text.includes(VEHICLES[FD_STORM_RIDE].name)); markClear(s.char, D, 5);
  const a = fdPrize(world, s, 5, 1, 'chase').text, b = fdPrize(world, s, 5, 1, 'chase').text; for (const w of [FD_TITLES[5], VEHICLES[FD_STORM_RIDE].name, ITEMS[it].name]) { assert.ok(a.includes(w), w); assert.ok(!b.includes(w)); }
  assert.equal(s.char.vehicles.filter((v) => v === FD_STORM_RIDE).length, 1); assert.ok(qvScreen(s.char).done.some((q) => q.title === FD_TITLES[5]));
  for (const id of FD_MAPS_STORM) { const m = MAPS[id]; assert.ok(m.famOnly !== undefined && m.fdStorm); assert.ok(screenOld({ conn: { web: true, maps: 99, fd: true, fdNight: true } }, id) && !screenOld({ conn: { web: true, maps: 99, fd: true, fdNight: true, fdStorm: true } }, id)); for (const r of ['michi', 'kuzure', 'futa']) { const R = FD_ROOM[r]; assert.ok(!isBlocked(m, Math.floor(R.x + R.start[0]), Math.floor(R.y + R.start[1]))); } }
});
test('主: 1ぴき目を つかまえた 時に 1人が 画面を 閉じて いても、もどったら のこりは 12秒まで（帯の 目もりも）。1人の ままなら 24秒', { skip: !OPEN }, async () => {
  for (const how of ['hidden', 'away']) for (const late of [0, 300]) {
    const { world, bots, run, g } = await room(460, 2, 'michi'), R = FD_ROOM.futa, [a, b] = bots; run.st.room = 'futa'; run.st.ph = 'chase'; run.st.t = 1000; FUTA.open(g); const o = g.st.ku, [w, m] = o.l;
    cut(world, b, how); Object.assign(w, { ph: 'rest', t: 9000, cool: 1e9, x: R.x + 6, y: R.y + 8 }); Object.assign(m, { ph: 'rest', t: 1e9, x: R.x + R.w - 4, y: R.y + 4 }); world.placeSession(b.s, b.s.map, R.x + 12.5, R.y + 15.5, 'up', true); world.placeSession(a.s, a.s.map, w.x + 0.5, w.y, 'left', true);
    await tick(world, bots, 2); assert.ok(w.held && o.left > FT.hold); await tick(world, bots, late); const left = o.left, bar = () => FUTA.hud(g, g.k, a.s).g; assert.ok(w.held && Math.abs(bar() - left / FT.solo) < 1e-6, `${late}`);
    home(b); await tick(world, bots, 1);
    if (!late) { assert.equal(o.left, FT.hold - 50); assert.ok(bar() > 0.98, '帯は 12秒が いっぱい'); } else { assert.equal(o.left, left - 50, 'もう 12秒より 短い → そのまま'); assert.ok(Math.abs(bar() - o.left / FT.solo) < 1e-6); }
    const g0 = bar(); cut(world, b, how); await tick(world, bots, 1); assert.ok(bar() <= g0 && bar() > g0 - 0.02, 'また 閉じても 帯は とばない');
  }
});
