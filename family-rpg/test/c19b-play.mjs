// 第6部 第2章 第2幕の しかけを 本物の サーバーで（node --import ./test/c19b-open-hook.mjs test/c19b-play.mjs。test/c19b-play.test.js から）※ ネタバレ注意
//   残り足・ふいごを、1人・2人・4人・自動追跡・途中で 切れた 時・サーバーを 入れ直した 時・でたらめに 歩いた 時で。歩く はやさは 画面と 同じ（1びょう 4.6マス）
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C19A, C19A_MAP } from '../public/js/shared/maps/c19a-flags.js';
import { C19A_MARK } from '../public/js/shared/maps/c19a-names.js';
import { C19B as C, C19B_MAP as M } from '../public/js/shared/maps/c19b-flags.js';
import { C19B_CHEST_SPOTS, C19B_POS as P, PLAY19B, SEA_POS19B as SEA } from '../public/js/shared/maps/c19b-rows.js';
import { levels19b, reach19b, safe19b, start19b, thinAt } from '../public/js/shared/c19b-rules.js';

import { C19B_MARK as KB, C19B_NAME } from '../public/js/shared/maps/c19b-names.js';
import { ruraPlaceTable } from '../public/js/shared/data/rura-places.js';
import { learnedAbilities } from '../public/js/shared/stats.js';

import { NIOI19, nioiKind, repairTe19 } from '../public/js/shared/world/hand19.js';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { FALL19 } from '../public/js/shared/world/c19b-play.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { WQ14 } from '../public/js/shared/maps/work-quests14.js';
import { WQ15 } from '../public/js/shared/maps/work-quests15.js';

const outs = new Set(), tick = async (w) => { w.tick(50); await new Promise((r) => setImmediate(r)); };
const F = [C19A.start, C.start, KB.asa, KB.moya, KB.o1, KB.o2, KB.o3, KB.o4, KB.k1, KB.k2, KB.k3, KB.k4, ...Object.values(C19A_MARK).filter((k) => /_m_|^c19a_mark/.test(k))], at = (b) => [Math.floor(b.s.x), Math.floor(b.s.y)], xy = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
const crowd = async (n, seed = 7, F2 = F) => { const w = fixedWorld(seed), l = []; for (let i = 0; i < n; i++) { const b = await person(w, `家族${i}`, F2); l.push(b); if (i) joinParty(w, l[0], b); } for (const b of l) b.s.repelUntil = 1e15; w.offline = false; w.awayMs = 1e7; return [w, l]; };
const put = async (w, l, map, p) => { const [x, y] = xy(p); for (const b of l) { w.placeSession(b.s, map, x + 0.5, y + 0.5, 'up', true); b.s.trapMap = map; b.s.trapSafe = 0; b.s.busy = null; } await step(w, l, 2); };
const room = (w, b) => w.play19b.room(w, b.s), V = 4.6 * 0.05, said = (b, t, from = 0) => b.msgs.slice(from).some((m) => m.t === 'toast' && m.text.includes(t)), has = (w, b, f) => w.hasFlagFn(b.s)(f);
const move = (b, x, y, on = true) => b.send({ t: 'move', x, y, dir: Math.abs(x - b.s.x) > Math.abs(y - b.s.y) ? (x > b.s.x ? 'right' : 'left') : y > b.s.y ? 'down' : 'up', moving: on, seq: b.s.posSeq });
// 今 通れる マスだけを 通って 歩く（1歩ごとに 道を さがし直す）。thin … うすい 床も ふむ。もどり値 … 着いたか
function path(w, b, [gx, gy], thin) { const map = MAPS[b.s.map], h = w.hasFlagFn(b.s), k = (x, y) => y * map.w + x, [sx, sy] = at(b), q = [[sx, sy]], from = new Map([[k(sx, sy), null]]); for (const [x, y] of q) { if (x === gx && y === gy) { let c = [x, y], p; while ((p = from.get(k(...c))) && !(p[0] === sx && p[1] === sy)) c = p; return c; } for (const [a, d] of [[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]]) if (!from.has(k(a, d)) && a >= 0 && d >= 0 && a < map.w && d < map.h && !isBlocked(map, a, d, h) && !(map.warpAt.has(k(a, d)) && !(a === gx && d === gy)) && (thin || room(w, b)?.thin.get(`${a},${d}`)?.k === 1 || !thinAt(PLAY19B[b.s.map], a, d))) { from.set(k(a, d), [x, y]); q.push([a, d]); } } return null; }
const pace = (b, x, y, run = 1) => { const d = Math.hypot(x - b.s.x, y - b.s.y), v = V * run; move(b, ...(d <= v ? [x, y] : [b.s.x + ((x - b.s.x) / d) * v, b.s.y + ((y - b.s.y) / d) * v])); };
const walk = async (w, l, b, p, { thin = false, max = 900, run = 1 } = {}) => { const g = xy(p), m0 = b.s.map; for (let i = 0; i < max; i++) { if (b.s.map !== m0) return true; if (at(b)[0] === g[0] && at(b)[1] === g[1] && Math.hypot(b.s.x - g[0] - 0.5, b.s.y - g[1] - 0.5) < 0.05) return true; const c = at(b)[0] === g[0] && at(b)[1] === g[1] ? g : path(w, b, g, thin); if (!c) return false; pace(b, c[0] + 0.5, c[1] + 0.5, run); await step(w, l); } return false; };
const line = async (w, l, b, ps) => { for (const [x, y] of ps) for (let i = 0; i < 400 && Math.hypot(b.s.x - x - 0.5, b.s.y - y - 0.5) > 0.05; i++) { const { x: x0, y: y0, map } = b.s; pace(b, x + 0.5, y + 0.5); await step(w, l); if (b.s.map !== map || Math.hypot(b.s.x - x0, b.s.y - y0) > 1.5) return; } }; // まっすぐ（うすい 床の 上も）。落ちた・運ばれたら そこまで
const wait = async (w, l, ok, ms) => { for (let i = 0; i < ms / 50; i++) { if (ok()) return true; await step(w, l); } return ok(); };
const safe = (w, b, why) => { const [x, y] = at(b), bk = PLAY19B[b.s.map]; assert.ok(!isBlocked(MAPS[b.s.map], x, y, w.hasFlagFn(b.s)), `${why}: かべの 中 ${b.s.map} ${x},${y}`); if (bk?.rooms) assert.ok(safe19b(bk, room(w, b).lv, x, y), `${why}: 帰れない 所 ${b.s.map} ${x},${y}`); };
const ghost = (w, b) => { const e = room(w, b).tr[b.s.id]; return e && !e.rec ? e : null; }, rec = (w, b) => !!room(w, b).tr[b.s.id]?.rec, snap = (b) => b.msgs.filter((m) => m.t === 'snap').at(-1).sc19b;
const back = async (w, l, b) => { const n = new Bot(w, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; await step(w, [...l, n], 3); return n; };
const D = PLAY19B[M.o1].ashi.doors[0], M1 = PLAY19B[M.o1].ashi.marks[0].at, M2 = PLAY19B[M.o2].ashi.marks[0].at, S3 = PLAY19B[M.o3].ashi.spans[0], M3 = PLAY19B[M.o3].ashi.marks[0].at, only = process.argv[2], out = {};
const part = async (name, f) => { if (only && !name.includes(only)) return; try { await f(); out[name] = 1; } catch (e) { console.error(`✗ ${name}\n`, e.message, (e.stack || '').split('\n').filter((q) => q.includes('c19b')).slice(0, 4).join('\n')); out[name] = 0; process.exitCode = 1; } };
const door = async (w, l, a) => { // 1人で 戸を 通る: 石 → 板 → 戸の 前で 待つ → 残り足が 板に 立つ → 通る
  assert.ok(await walk(w, l, a, M1)); assert.ok(rec(w, a), '石を ふむと 覚え始める'); assert.ok(await walk(w, l, a, D.out[0])); assert.ok(has(w, a, `@x19b:d:${D.id}`), '板の 上に いる 間は 開く'); assert.ok(await wait(w, l, () => ghost(w, a), 9000)); assert.ok(await walk(w, l, a, [22, 28])); };

await part('戸-1人', async () => {
  const [w, l] = await crowd(1), [a] = l; await put(w, l, M.o1, P[M.o1].arrive); assert.ok(!(await walk(w, l, a, [22, 22])), '戸は 閉じて いる');
  assert.ok(await walk(w, l, a, D.out[0])); assert.ok(has(w, a, '@x19b:d:o1d')); assert.ok(!(await walk(w, l, a, [22, 22], { run: 1.35 })), '走っても 間に 合わない');
  await door(w, l, a); assert.ok(await wait(w, l, () => has(w, a, '@x19b:d:o1d'), 9000), '残り足が 板に 立つ'); assert.ok(snap(a).f[a.s.id].at, '画面へ 送る'); assert.ok(await walk(w, l, a, [22, 22])); safe(w, a, '戸の 向こう');
  assert.ok(await wait(w, l, () => !ghost(w, a), 25000)); assert.ok(!has(w, a, '@x19b:d:o1d')); assert.ok(await walk(w, l, a, [22, 23])); assert.ok(await walk(w, l, a, [22, 28]), '中の 板で 帰れる');
  assert.ok(await walk(w, l, a, P[M.o1].arrive)); assert.equal(rec(w, a), false);
});
await part('残り足-魔物', async () => { // 覚えて いる 間・残り足が いる 間は、歩く 魔物が しかけない（いっしょの 冒険の 人みんな）。消えたら、いつもどおり
  const [w, l] = await crowd(2), [a, b] = l; for (const q of l) q.s.repelUntil = 0; await put(w, l, M.o2, M2); await step(w, l, 2); const ms = w.mapStates.get(M.o2), hit = async (q) => { const id = 'test19'; ms.symbols.set(id, { id, sp, x: q.s.x, y: q.s.y, hx: q.s.x, hy: q.s.y, vx: 0, vy: 0, t: 9e9, dir: 'down', state: 'wander', zone: MAPS[M.o2].zoneAt(...at(q)), speed: 0, level: 180, aggro: true, group: [sp] }); q.s.invuln = 0; q.send({ t: 'touch', id }); const r = !!q.s.battleId; await step(w, l, 2); ms.symbols.delete(id); return r; };
  const sp = Object.keys(MONSTERS).find((k) => /^c19b_/.test(k)); await step(w, l, 2); assert.ok(rec(w, a)); let far = 99, out0 = null; const m = MAPS[M.o2]; for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) { const d = Math.hypot(x - M2[0], y - M2[1]); if (d < far && !m.zoneAt(x, y).startsWith('safe') && !isBlocked(m, x, y, w.hasFlagFn(a.s))) { far = d; out0 = [x, y]; } } await put(w, l, M.o2, out0); // しかけの まわりは 始めから 魔物が 出ない ので、外の 所で
  for (const q of l) assert.ok(!(await hit(q)), '覚えて いる 間');
  assert.ok(await wait(w, l, () => ghost(w, a), 9000)); for (const q of l) assert.ok(!(await hit(q)), '残り足が いる 間'); assert.ok(await wait(w, l, () => !ghost(w, a), 25000)); await step(w, l, 40); assert.ok(!(a.s.calm19 > w.now()), '消えたら 止まる'); a.s.invuln = 0; assert.ok(await hit(a), `消えたら、いつもどおり ${MAPS[M.o2].zoneAt(...at(a))} ${at(a)} ${sp} ${a.s.flying}`);
});
await part('戸-2人', async () => {
  const [w, l] = await crowd(2), [a, b] = l; await put(w, l, M.o1, P[M.o1].arrive); assert.ok(await walk(w, l, a, D.out[0])); assert.ok(await walk(w, l, b, [22, 22]), '1人が 立てば、もう1人が 通れる'); assert.ok(await walk(w, l, b, [22, 23])); assert.ok(await walk(w, l, a, [22, 24]), '中の 板で 2人目も'); safe(w, a, '2人目');
  // 戸の マスに 人が いる 間は 閉じない
  await put(w, [a], M.o1, [22, 26]); await put(w, [b], M.o1, [22, 23]); await step(w, l, 2); await put(w, [a], M.o1, [22, 26]); await put(w, [b], M.o1, [22, 20]); await step(w, l, 200); assert.deepEqual(at(a), [22, 26]); assert.ok(has(w, a, '@x19b:d:o1d')); safe(w, a, '戸の 下'); assert.ok(await walk(w, l, a, [22, 28])); await step(w, l, 3); assert.ok(!has(w, a, '@x19b:d:o1d'));
});
await part('戸-切れる', async () => {
  const [w, l] = await crowd(3), [a, b, c] = l; await put(w, l, M.o1, P[M.o1].arrive); assert.ok(await walk(w, l, a, M1)); w.disconnect(a.s, a.conn); await step(w, [b, c], 3); assert.equal(Object.keys(room(w, b).tr).length, 0, '覚えて いる 間に 切れた 人の 物は 消える'); const a2 = await back(w, [b, c], a), l2 = [a2, b, c]; safe(w, a2, 'もどった');
  await put(w, [a2, b], M.o1, [22, 20]); await put(w, [c], M.o1, [22, 26]); await put(w, [b], M.o1, [22, 23]); await step(w, l2, 2); await put(w, [c], M.o1, [22, 26]); w.disconnect(c.s, c.conn); await put(w, [b], M.o1, [22, 18]); await step(w, [a2, b], 200); const c2 = await back(w, [a2, b], c); safe(w, c2, '戸の 下で 切れた 人'); assert.ok(await walk(w, [a2, b, c2], c2, P[M.o1].arrive));
  // リーダーが 切れても、残った 人が 1人で 通れて、帰れる
  w.disconnect(a2.s, a2.conn); await put(w, [b], M.o1, P[M.o1].arrive); await door(w, [b, c2], b); assert.ok(await wait(w, [b, c2], () => has(w, b, '@x19b:d:o1d'), 9000)); assert.ok(await walk(w, [b, c2], b, [22, 22]));
});
const thinOnce = async (w, l, a) => { assert.ok(await walk(w, l, a, M2)); assert.ok(rec(w, a)); await line(w, l, a, [[21, 34]]); await step(w, l, 1); const y0 = at(a); assert.ok(y0[0] >= 34, `落ちる ${y0}`); for (let i = 0; i < 60 && a.s.trapSafe > w.now(); i++) await step(w, l); await line(w, l, a, [[at(a)[0], 27]]); };
await part('床-1人', async () => {
  const [w, l] = await crowd(1), [a] = l, b = PLAY19B[M.o2]; await put(w, l, M.o2, P[M.o2].arrive); await thinOnce(w, l, a); assert.ok(at(a)[0] >= 34, '下の 段に いる'); safe(w, a, '下の 段');
  assert.ok(await walk(w, l, a, [29, 42]), `下の 段から 歩いて もどれる ${at(a)}`); assert.ok(await wait(w, l, () => ghost(w, a) || a.s.x < 0, 9000)); const e = ghost(w, a); assert.ok(e); await wait(w, l, () => !ghost(w, a), 25000);
  // 通しで: 下で 歩いた 形を、残り足が 上で 歩く。その 間に もどって、固い 所を 渡る
  let ok = false; for (let k = 0; k < 3 && !ok; k++) { await put(w, l, M.o2, P[M.o2].arrive); await thinOnce(w, l, a); await walk(w, l, a, [21, 36]); assert.ok(await wait(w, l, () => room(w, a).thin.get('21,27')?.k === 1, 20000), '下で ふんだ マスと 同じ 上の マスが 固い'); ok = await walk(w, l, a, [21, 26]); }
  assert.ok(ok, `渡れる ${at(a)}`); safe(w, a, '渡った'); assert.ok(at(a)[1] === 26); const n = [...room(w, a).thin.values()].filter((c) => c.k === 1).length; assert.ok(n >= 4, `固い 床 ${n}`); await wait(w, l, () => !room(w, a).thin.size, 30000);
  // 帰り: うすい 床を ふんで 落ちても、入口へ 歩いて もどれる
  await line(w, l, a, [[21, 28]]); await step(w, l, 2); assert.ok(at(a)[0] >= 34); assert.ok(await walk(w, l, a, P[M.o2].arrive)); void b;
});
await part('床-案内', async () => { // 覚えて いる 間に 初めて 落ちた 時だけ・1度だけ・いっしょの 家族にも。覚えて いない 時に 落ちても 出さない
  const [w, l] = await crowd(2), [a, b] = l, n = (q) => q.msgs.filter((m) => m.t === 'toast' && m.text === FALL19).length; await put(w, l, M.o2, P[M.o2].arrive); await put(w, [a], M.o2, [20, 36]); await line(w, l, a, [[20, 34]]); assert.ok(at(a)[0] >= 34); assert.equal(n(a), 0);
  for (const k of [1, 1]) { await put(w, [a], M.o2, P[M.o2].arrive); await thinOnce(w, l, a); assert.equal(n(a), k); assert.equal(n(b), k); await wait(w, l, () => !rec(w, a) && !ghost(w, a), 30000); } assert.ok(FALL19.split('\n').every((q) => q.length <= 24));
});
await part('余裕', async () => { // スマホで 歩く 速さ（走らない）より さらに 2割 おそく ても、どの 道も 1回で 間に 合う。宝箱の 遠回りも
  const SLOW = 0.8, goes = async (w, l, a, ps) => { for (const p of ps) { const [x, y] = p; for (let i = 0; i < 400 && Math.hypot(a.s.x - x - 0.5, a.s.y - y - 0.5) > 0.05; i++) { const x0 = a.s.x; if (a.s.trapSafe > w.now() + 100 && at(a)[0] >= 34) { await step(w, l); continue; } pace(a, x + 0.5, y + 0.5, SLOW); await step(w, l); if (Math.abs(a.s.x - x0) > 5) break; } } }, left = (w, a) => 8000 - (w.now() - room(w, a).tr[a.s.id].t0), ms = {};
  { const [w, l] = await crowd(1), [a] = l; await put(w, l, M.o1, P[M.o1].arrive); await walk(w, l, a, M1, { run: SLOW }); await walk(w, l, a, D.out[0], { run: SLOW }); assert.ok(rec(w, a)); ms['板'] = left(w, a); await wait(w, l, () => !rec(w, a), 9000); /* 足元の 輪が 消えるまで 板の 上に */ await walk(w, l, a, [22, 28], { run: SLOW }); assert.ok(await wait(w, l, () => has(w, a, '@x19b:d:o1d'), 9000)); assert.ok(await walk(w, l, a, [22, 22], { run: SLOW }), '1回で 通れる'); }
  // うすい 床: まっすぐ 向こうへ／宝箱へ／宝箱へ 寄って から 向こうへ（下の 段で、上と 同じ 形に）
  const dx = PLAY19B[M.o2].ashi.thin.off[0], N0 = [21, 27], BOX = [17, 29], S0 = [21, 33];
  for (const [k, ps, goal] of [['向こう', [N0], [21, 26]], ['宝箱', [[21, 29], BOX], BOX], ['宝箱から 向こう', [[21, 29], BOX, [21, 29], N0], [21, 26]]]) {
    const [w, l] = await crowd(1), [a] = l; await put(w, l, M.o2, P[M.o2].arrive); await walk(w, l, a, M2, { run: SLOW }); await goes(w, l, a, [[21, 34]]); assert.ok(at(a)[0] >= 34, k); await goes(w, l, a, [S0, ...ps].map(([x, y]) => [x + dx, y])); assert.ok(rec(w, a), `${k}: 8秒の 内に`); ms[k] = left(w, a);
    assert.ok(await walk(w, l, a, M2.map((v, i) => (i ? v - 1 : v)), { run: SLOW })); const last = ps.at(-1), box = k === '宝箱' ? '19,29' : last.join(','); assert.ok(await wait(w, l, () => room(w, a).thin.get(box)?.k === 1 || room(w, a).thin.get('20,29')?.k === 1, 20000), k); if (k === '向こう' || k === '宝箱から 向こう') await wait(w, l, () => room(w, a).thin.get(N0.join(','))?.k === 1, 20000); assert.ok(await walk(w, l, a, goal, { run: SLOW }), `${k}: 1回で 渡れる ${at(a)}`); if (k === '宝箱から 向こう') continue;
  }
  { const [w, l] = await crowd(1), [a] = l; await put(w, l, M.o3, P[M.o3].arrive); await walk(w, l, a, M3, { run: SLOW }); await goes(w, l, a, S3.stones); assert.ok(rec(w, a)); ms['石'] = left(w, a); assert.equal(room(w, a).span.o3b.n, S3.stones.length); await wait(w, l, () => !rec(w, a), 9000); assert.ok(await walk(w, l, a, [22, 30], { run: SLOW })); assert.ok(await wait(w, l, () => room(w, a).span.o3b.rows === S3.cells.length, 12000)); assert.ok(await walk(w, l, a, [22, 20], { run: SLOW }), '橋: 1回で'); }
  out['残り 秒'] = Object.fromEntries(Object.entries(ms).map(([k, v]) => [k, v / 1000])); for (const [k, v] of Object.entries(ms)) assert.ok(v >= 1000, `${k} の 残り ${v}`);
});
await part('床-2人', async () => {
  const [w, l] = await crowd(2), [a, b] = l; await put(w, [a], M.o2, P[M.o2].arrive); await put(w, [b], M.o2, [21, 35]); await thinOnce(w, l, a); assert.ok(await wait(w, l, () => room(w, a).thin.get('21,27')?.k === 1, 20000)); assert.ok(await walk(w, l, b, [21, 26]), 'もう1人が 渡る'); safe(w, b, '渡った'); assert.ok(await walk(w, l, a, P[M.o2].arrive)); safe(w, a, '下から');
  // うすい 床の 上で 切れた 人・固い 床が 切れた 時に 上に いる 人は、下の 段へ
  await put(w, [b], M.o2, [16, 29]); w.disconnect(b.s, b.conn); b.s.x = 22.5; b.s.y = 30.5; await step(w, [a], 3); assert.ok(b.s.x >= 34, `切れた 人も 下へ ${b.s.x}`); const n = await back(w, [a], b); safe(w, n, 'もどった 人'); assert.ok(await walk(w, [a, n], n, P[M.o2].arrive));
});
await part('床-追跡', async () => {
  const [w, l] = await crowd(3), [a, b, c] = l; for (const q of [b, c]) q.s.follow = true; await put(w, l, M.o2, [21, 36]); await line(w, l, a, [[21, 34]]); await step(w, l, 3); assert.ok(at(a)[0] >= 34); await step(w, l, 80); for (const q of [b, c]) { assert.ok(Math.hypot(q.s.x - a.s.x, q.s.y - a.s.y) < 8, `${q.name} ${at(q)} / ${at(a)}`); safe(w, q, '追跡'); }
  assert.ok(await walk(w, l, a, P[M.o2].arrive)); await step(w, l, 80); for (const q of [b, c]) safe(w, q, '追跡 帰り');
});
const stones = async (w, l, a) => { assert.ok(await walk(w, l, a, M3)); await line(w, l, a, S3.stones); };
await part('橋-1人', async () => {
  const [w, l] = await crowd(1), [a] = l, top = S3.cells.length; await put(w, l, M.o3, P[M.o3].arrive); await stones(w, l, a); assert.equal(room(w, a).span.o3b.rows, top, '順に ふむと のびる'); assert.ok(!(await walk(w, l, a, [22, 20], { run: 1.35 })), '走っても 引っこむ');
  await wait(w, l, () => !ghost(w, a) && !rec(w, a), 25000); await stones(w, l, a); assert.ok(await wait(w, l, () => ghost(w, a), 9000)); assert.ok(await walk(w, l, a, [22, 30])); assert.ok(await wait(w, l, () => room(w, a).span.o3b.rows === top, 12000), '残り足が ふむ'); assert.ok(await walk(w, l, a, [22, 20])); safe(w, a, '渡った');
  await wait(w, l, () => !ghost(w, a), 25000); await step(w, l, 40); assert.equal(room(w, a).span.o3b.rows, 0); assert.ok(await walk(w, l, a, [22, 21])); assert.ok(await walk(w, l, a, [22, 31], { run: 1 }), '向こうの 板で 帰れる'); assert.ok(await walk(w, l, a, P[M.o3].arrive));
});
await part('橋-2人・追跡', async () => {
  const [w, l] = await crowd(3), [a, b, c] = l; await put(w, l, M.o3, P[M.o3].arrive); await put(w, [b, c], M.o3, [22, 30]); await stones(w, l, a); assert.ok(await walk(w, l, b, [22, 20]), '1人が ふんで、1人が 渡る'); assert.ok(await walk(w, l, b, [22, 21])); assert.ok(await walk(w, l, c, [23, 20])); assert.ok(await walk(w, l, a, [23, 19])); for (const q of l) safe(w, q, '渡った');
  // 橋の 上で 切れた 人: 橋は 引っこまない（切れた 人の 分も）。もどれば 歩ける
  await put(w, [b], M.o3, [22, 21]); await step(w, l, 2); await put(w, [c], M.o3, [22, 25]); w.disconnect(c.s, c.conn); await put(w, [b], M.o3, [22, 15]); await step(w, [a, b], 200); const c2 = await back(w, [a, b], c); safe(w, c2, '橋の 上で 切れた'); assert.ok(await walk(w, [a, b, c2], c2, [22, 21]));
  // 追跡: リーダーが 渡り、ついて 来る 人が 岸に 残された → そばへ
  c2.s.follow = true; await put(w, [a], M.o3, [22, 18]); await put(w, [c2], M.o3, [22, 33]); await step(w, [a, b, c2], 160); assert.ok(at(c2)[1] < 21, `そばへ ${at(c2)}`); safe(w, c2, '追跡');
});
const press = async (w, l, b, id) => { const f = PLAY19B[b.s.map].fuigo.find((q) => q.id === id); await put(w, [b], b.s.map, f.stand); b.send({ t: 'interact', kind: 'tile', x: f.at[0], y: f.at[1] }); await step(w, l, 18); };
await part('ふいご-1人', async () => {
  const [w, l] = await crowd(1), [a] = l; await put(w, l, M.k1, P[M.k1].arrive); assert.equal(await walk(w, l, a, P[M.k1].north[0]), false, 'はじめは 先へ 行けない'); await press(w, l, a, 'k1f'); assert.deepEqual(room(w, a).lv, { a: 0, b: 2 }); assert.ok(has(w, a, '@x19b:k:b:2')); await press(w, l, a, 'k1f'); assert.ok(said(a, 'けむりは、無い')); assert.deepEqual(room(w, a).lv, { a: 0, b: 2 });
  assert.ok(await walk(w, l, a, P[M.k1].north[0]), '北へ'); await step(w, l, 3); assert.equal(a.s.map, M.k2); safe(w, a, '次の 地図');
  assert.equal(await walk(w, l, a, P[M.k2].door[0]), false); const n = a.msgs.length; await press(w, l, a, 'k2h'); assert.ok(said(a, 'いっぱい', n) || JSON.stringify(room(w, a).lv) !== JSON.stringify(start19b(PLAY19B[M.k2]))); for (const d of PLAY19B[M.k2].drops) if (await walk(w, l, a, [d.x, d.y])) { await step(w, l, 14); break; } assert.ok(await walk(w, l, a, P[M.k2].arrive), 'いつでも 入口へ');
});
await part('ふいご-人が いる', async () => {
  const [w, l] = await crowd(3), [a, b, c] = l, A = PLAY19B[M.k1].rooms.find((q) => q.id === 'a').box; await put(w, l, M.k1, P[M.k1].arrive); await press(w, l, a, 'k1f'); await put(w, [b], M.k1, [A.x + 1, A.y + 1]); assert.deepEqual(at(b), [A.x + 1, A.y + 1]); safe(w, b, '囲いの 中');
  const B = PLAY19B[M.k1].rooms.find((q) => q.id === 'b').box; await put(w, [c], M.k1, [B.x + 1, B.y + 1]); room(w, a).lv = { a: 1, b: 1 }; await step(w, l, 2); for (const q of l) safe(w, q, '囲いが 変わった'); room(w, a).lv = { a: 0, b: 2 }; await put(w, [c], M.k1, [B.x + 1, B.y + 1]); assert.deepEqual(at(c), [B.x + 1, B.y + 1], '濃い けむりの 上'); // けむりが 濃い 囲いの 上に 人
  // 中・上に 人が いる 間は 動かない（k3 の 逆向きの ふいごで）
  const L = PLAY19B[M.k3], rm = (id) => L.rooms.find((q) => q.id === id).box, set = (lv) => { room(w, a).lv = lv; room(w, a).view = null; }; await put(w, l, M.k3, P[M.k3].arrive); const lv = levels19b(L).find((v) => v.a === 1 && v.b === 0) || levels19b(L).find((v) => v.a > 0 && v.b === 0); assert.ok(lv, 'なりうる'); set({ ...lv }); await put(w, [b], M.k3, [rm('b').x + 1, rm('b').y + 1]); const inB = at(b)[0] === rm('b').x + 1;
  if (inB) { let k = a.msgs.length; await press(w, l, a, 'k3f'); assert.deepEqual(room(w, a).lv, lv, '動かない'); assert.ok(said(a, '中に、だれかいる', k)); w.disconnect(b.s, b.conn); await press(w, [a, c], a, 'k3f'); assert.notDeepEqual(room(w, a).lv, lv, '切れた 人は 待たない'); const b2 = await back(w, [a, c], b); safe(w, b2, '切れて いた 人'); assert.ok(await walk(w, [a, b2, c], b2, P[M.k3].arrive)); k = 0; } out.中に = inB;
});
await part('ふいご-上に 人', async () => {
  const [w, l] = await crowd(2), [a, b] = l; let n = 0; for (const id of [M.k2, M.k3]) { const L = PLAY19B[id]; await put(w, l, id, P[id].arrive); for (const lv of levels19b(L)) for (const f of L.fuigo) for (const rid of [f.from, f.to]) { if (lv[rid] !== 2) continue; const q = L.rooms.find((z) => z.id === rid); if (!q.high.length || !lv[f.from] || lv[f.from] + lv[f.to] > 2) continue; room(w, a).lv = { ...lv }; room(w, a).view = null; await put(w, [b], id, [q.box.x + 1, q.box.y + 1]); if (at(b)[0] !== q.box.x + 1) continue; const k = a.msgs.length; await press(w, l, a, f.id); assert.deepEqual(room(w, a).lv, lv); assert.ok(said(a, '上に、だれかいる', k)); assert.deepEqual(at(b), [q.box.x + 1, q.box.y + 1]); n++; } } assert.ok(n >= 2, `${n}`); out.上に = n;
});
await part('ふいご-追跡', async () => {
  const [w, l] = await crowd(3), [a, b, c] = l; for (const q of [b, c]) q.s.follow = true; const L = PLAY19B[M.k1]; await put(w, l, M.k1, P[M.k1].arrive); await press(w, l, a, 'k1f'); const d = L.drops[0]; await put(w, l, M.k1, [d.x, d.y - 1]); await line(w, l, a, [[d.x, d.y]]); await step(w, l, 80); assert.deepEqual(at(a), d.to); for (const q of [b, c]) { safe(w, q, '段から'); assert.ok(Math.hypot(q.s.x - a.s.x, q.s.y - a.s.y) < 8, `${at(q)}`); }
  await put(w, [a], M.k1, [33, 14]); await put(w, [b, c], M.k1, P[M.k1].arrive); await step(w, l, 80); for (const q of [b, c]) safe(w, q, '追跡');
});
await part('入れ直し', async () => { // サーバーを 入れ直した 時: どの 立てる 所でも、帰れる
  const [w, l] = await crowd(2), [a, b] = l; let n = 0; for (const [id, bk] of Object.entries(PLAY19B)) for (let y = 1; y < bk.rows.length; y += 2) for (let x = 1 + (y % 4 > 1 ? 1 : 0); x < bk.rows[0].length; x += 3) { const states = bk.rooms ? levels19b(bk) : [{}]; if (!states.some((s) => reach19b(bk, s, x, y, false).size) && !(bk.ashi && 'Gg'.includes(bk.rows[y][x]))) continue; if (MAPS[id].warpAt.has(y * MAPS[id].w + x)) continue; n++; w.play19bs = new Map(); a.s.map = id; a.s.x = x + 0.5; a.s.y = y + 0.5; a.s.busy = null; if (b.s.map !== C19A_MAP.dock) await put(w, [b], C19A_MAP.dock, [12, 10]); await step(w, [a], 3); safe(w, a, `入れ直し ${x},${y}`); } assert.ok(n > 500, `${n}`); out.入れ直した = n;
});
await part('でたらめ', async () => { // 3人が でたらめに 歩き・押し・切れても、いつも 帰れる
  for (const id of Object.values(M)) { const [w, l] = await crowd(3, 11 + id.length + id.charCodeAt(id.length - 1)), bk = PLAY19B[id]; let seed = 5; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n; await put(w, l, id, P[id].arrive); l[2].s.follow = true; let L = l;
    for (let t = 0; t < 60; t++) { for (const b of L) { if (b.s.map !== id) { await put(w, [b], id, P[id].arrive); continue; } const spots = []; for (let y = 1; y < bk.rows.length - 1; y++) for (let x = 1; x < bk.rows[0].length - 1; x++) if (!isBlocked(MAPS[id], x, y, w.hasFlagFn(b.s)) && !MAPS[id].warpAt.has(y * MAPS[id].w + x) && Math.hypot(x - b.s.x, y - b.s.y) < 14) spots.push([x, y]); const hot = [...(bk.ashi?.marks || []).map((m) => m.at), ...(bk.fuigo || []).map((f) => f.stand), ...(bk.ashi?.doors || []).flatMap((d) => [...d.out, ...d.in]), ...(bk.ashi?.spans || []).flatMap((s) => [...s.stones, ...s.in])], g = rnd(3) ? spots[rnd(spots.length)] : hot[rnd(hot.length)]; if (g) await walk(w, L, b, g, { thin: rnd(2) === 1, max: 40 + rnd(120) }); if (b.s.map !== id) continue; const f = bk.fuigo?.find((q) => q.stand[0] === at(b)[0] && q.stand[1] === at(b)[1]); if (f) b.send({ t: 'interact', kind: 'tile', x: f.at[0], y: f.at[1] }); await step(w, L, 2); }
      if (t % 13 === 12) { const b = L[1]; w.disconnect(b.s, b.conn); await step(w, [L[0], L[2]], 40); L = [L[0], await back(w, [L[0], L[2]], b), L[2]]; }
      for (const b of L) if (b.s.map === id && !b.s.flying) safe(w, b, `でたらめ ${t}`); }
    // さいごに: 1人ずつ、ほかの 人は 切れた ことに して、自分だけで 入口へ
    const a = L[0]; if (a.s.map === id) { for (const b of L.slice(1)) w.disconnect(b.s, b.conn); for (let k = 0; k < 8 && !(await walk(w, [a], a, P[id].arrive)); k++) { const A = bk.ashi; if (!A) { const d = (bk.drops || []).flatMap((q) => [[q.x, q.y]]); for (const p of d) if (await walk(w, [a], a, p)) { await step(w, [a], 14); break; } } else { for (const p of [...(A.doors || []), ...(A.spans || [])].flatMap((q) => q.in)) if (await walk(w, [a], a, p)) break; if (A.thin) await walk(w, [a], a, [21, 28], { thin: true }); await step(w, [a], 14); } } assert.ok(at(a).every((v, i) => v === xy(P[id].arrive)[i]), `1人で 帰れない ${id} ${at(a)}`); } }
});
await part('海', async () => { // 根の 海: 二つの 島の 舟着き・もやの 筋（1 の 場面の 前は 通れない）
  for (const open of [true, false]) for (const [k, id] of [['oto', M.o1], ['kemuri', M.k1]]) { const [w, l] = await crowd(2, 7, open ? F : F.filter((f) => f !== C.start)), [a, b] = l, T = SEA[`${k}Back`]; await put(w, l, C19A_MAP.sea, [T.x, 21]); const row = async (n) => { for (let i = 0; i < n; i++) { move(a, a.s.x, a.s.y - 0.35); await step(w, l, 1); if (a.s.map !== C19A_MAP.sea) break; } }; await row(40); await step(w, l, 5);
    if (!open) { for (const q of l) { assert.equal(q.s.map, C19A_MAP.sea, 'まだ 上がれない'); assert.ok(!MAPS[C19A_MAP.sea].moya19.has(at(q)[1] * MAPS[C19A_MAP.sea].w + at(q)[0]), `${at(q)}`); } assert.ok(said(a, 'もやの中で')); continue; } for (const q of l) { assert.equal(q.s.map, id, `${k} ${q.name} ${q.s.map} ${at(q)}`); safe(w, q, '上陸'); }
    assert.ok(await walk(w, l, a, P[id].south[1])); await step(w, l, 5); assert.equal(a.s.map, C19A_MAP.sea); assert.deepEqual(at(a), [T.x, T.y]); await step(w, l, 20); assert.equal(a.s.map, C19A_MAP.sea, '着いて すぐ また 上がらない'); }
});
await part('戻る道具', async () => { // ルーラ・帰り道の羽・リレミト・みちびきの糸を、6枚の どの しかけの 所からも（リーダー・ついて 来る 家族。印の 後は 二つの 島へ ルーラで 行ける）
  const [w, l] = await crowd(2, 7, [...F, C.oto, C.kemuri]), [a, b] = l, c = a.s.char; b.s.follow = true; c.jobs.mage = { lv: 20, b: 9999 }; (c.visited ||= {}).town = true; const L = learnedAbilities(c); assert.ok(L.includes('rura') && L.includes('riremito'), '呪文を 覚えて いる'); let n = 0;
  const table = Object.entries(ruraPlaceTable()).filter(([, v]) => Object.values(M).includes(v.map)); assert.deepEqual(table.map(([, v]) => [v.map, v.name]), [[M.o1, C19B_NAME.o2], [M.k1, C19B_NAME.k2]]);
  for (const [id, bk] of Object.entries(PLAY19B)) {
    const A = bk.ashi || {}, spots = [P[id].arrive, P[id].back, P[id].inn, P[id].bossStart, ...(A.marks || []).map((m) => m.at), ...(A.doors || []).flatMap((d) => [d.out[0], d.in[0]]), ...(A.thin ? [[37, 29], [24, 26]] : []), ...(A.spans || []).flatMap((s) => [s.stones[1], s.in[0]]), ...(bk.fuigo || []).map((f) => f.stand)].filter(Boolean);
    for (const p of spots) for (const act of [{ action: 'useItem', id: 'guide_thread' }, { action: 'cast', who: 'self', id: 'riremito' }, { action: 'useItem', id: 'return_wing', place: M.k1 }, { action: 'useItem', id: 'return_wing', place: 'town' }, { action: 'cast', who: 'self', id: 'rura', place: M.o1 }]) {
      for (const k of ['guide_thread', 'return_wing']) { c.items = c.items.filter((i) => i.id !== k); c.items.push({ id: k, n: 3 }); } c.mp = c.maxMp = 999; await put(w, l, id, p); const why = `${id} ${xy(p)} ${act.id} ${act.place || ''}`, k = a.msgs.length; a.send({ t: 'menu', ...act }); await step(w, l, 6);
      const say = a.msgs.slice(k).filter((m) => m.text).map((m) => m.text).join('|'), out = !act.place, want = act.place === 'town' ? 'overworld' : act.place; if (want) assert.equal(a.s.map, want, `${why} ${say}`); else assert.ok(!Object.values(M).includes(a.s.map), `${why} → ${a.s.map} ${say}`);
      assert.equal(b.s.map, a.s.map, `${why} 家族も`); const t2 = MAPS[a.s.map]; assert.ok(!isBlocked(t2, ...at(a), w.hasFlagFn(a.s)), `${why} 着いた 所`); if (out) outs.add(`${id}→${a.s.map} ${at(a)}`); n++;
      assert.ok(!Object.values(w.play19bs ? Object.fromEntries(w.play19bs) : {}).some((r) => r.tr[a.s.id] && r.map !== a.s.map), `${why} 残り足が のこらない`); if (a.s.map === C19A_MAP.sea) { await step(w, l, 4); assert.ok(!MAPS[C19A_MAP.sea].moya19.has(at(a)[1] * MAPS[C19A_MAP.sea].w + at(a)[0]) || MAPS[C19A_MAP.sea].lane19.at.has(at(a)[1] * MAPS[C19A_MAP.sea].w + at(a)[0]), why); }
    }
  }
  out.戻る = n; out.出る先 = [...outs];
});
await part('手と匂い', async () => { // 同じ 場面でも、人ごとに 字が ちがう。後から 来た 人・つなぎ直した 人・セーブの 形
  const [w, l] = await crowd(4), [a, b, c, d] = l; await put(w, l, M.o1, P[M.o1].arrive); await put(w, [d], C19A_MAP.dock, [12, 10]); for (const q of l) { q.s.char.job = 'warrior'; delete q.s.char.flags[KB.o2]; delete q.s.char.dish; delete q.s.char.te19; delete q.s.char.flags[WQ14.kfieldDone]; delete q.s.char.flags[WQ15.wfieldDone]; }
  const te = (q, v) => q.send({ t: 'c19', k: 'te', v }), last = (q) => q.msgs.filter((m) => m.t === 'script').at(-1), txt = (q) => last(q).steps.filter((s) => s[0] === 'say').map((s) => s[2]);
  te(a, '10000000'); assert.equal(a.s.char.te19, undefined, '手を 見せて もらう 前は 持たない'); let zz = [['te19'], ['say', '手', '今日は、{t1}が、ぬるいね。'], ['say', '手', '{t4}は、{t8}の 方が、\n白かった。'], ['say', null, '{nioi}'], ['choice', '返す形は？', ['{t1}', '{t3}'], [[], []]], ['say', '手', 'あの{t3}は、めくらない事。']]; SCRIPTS.c19b_zz = () => zz; STORY_SCRIPTS.add('c19b_zz');
  a.choice = 1; const hold = (q) => { q.queue = []; }; runScript(w, a.s, 'c19b_zz'); await tick(w); assert.equal(a.s.char.te19, '00000000'); assert.equal(b.s.char.te19, '00000000', '一人ずつ 持つ'); te(a, '14000006'); te(b, '20000000'); te(b, '９'); te(b, '99999999'); te(b, null); assert.equal(b.s.char.te19, '20000000', '形の くずれた 物は 聞かない'); assert.equal(a.char.te19, '14000006', '画面へ');
  for (const q of l) hold(q); a.s.busy = null; w.runs.clear(); for (const q of [a, b, c]) { q.s.busy = null; q.s.runId = null; } zz = zz.slice(1); runScript(w, a.s, 'c19b_zz'); await tick(w);
  assert.equal(txt(a)[0], '今日は、《水》が、ぬるいね。'); assert.equal(txt(b)[0], '今日は、《石》が、ぬるいね。'); assert.equal(txt(c)[0], '今日は、〔一〕が、ぬるいね。'); assert.equal(txt(a)[1], '〔四〕は、《歌》の 方が、\n白かった。'); assert.deepEqual(last(c).steps[1][3], { te: [4, 8] });
  assert.equal(txt(a)[2], NIOI19[0]); assert.equal(txt(b)[2], NIOI19[8], '同じ 文の 2人目'); assert.equal(txt(c)[2], NIOI19[10], '3人目'); assert.deepEqual(last(b).steps.at(-1)[2], [{ label: '《石》', te: 1 }, { label: '〔三〕', te: 3 }]);
  // 後から 来た 人・つなぎ直した 人にも、その 人の 字で。みんなの 分は 変わらない
  await put(w, [d], M.o1, P[M.o1].arrive); d.s.char.dish = { k: 'x' }; const run = [...w.runs.values()][0]; assert.ok(run.join(d.s)); assert.equal(txt(d)[2], NIOI19[7]); assert.equal(txt(d)[0], '今日は、〔一〕が、ぬるいね。'); run.sendLast(b.s); assert.equal(txt(b)[0], '今日は、《石》が、ぬるいね。'); assert.equal(txt(b)[2], NIOI19[8]);
  assert.ok(await quiet(w, l)); assert.equal(txt(c)[0], 'あの〔三〕は、めくらない事。'); assert.equal(a.msgs.some((m) => JSON.stringify(m).includes('{t')), false, '印の ままの 字は 送らない');
  // 仕事ごと・セーブ
  for (const [j, k] of [['monk', 2], ['mage', 3], ['priest', 4], ['tamer', 5], ['performer', 6], ['cook', 7], ['hero', 1], ['salaryman', 12], ['constant', 12]]) assert.equal(nioiKind({ job: j, flags: {} }), k, j); assert.equal(nioiKind({ job: 'mage', flags: { [WQ15.wfieldDone]: true } }), 10); assert.equal(NIOI19.length, 12);
  for (const [v, k] of [['12345678', true], ['123', false], [12345678, false], ['1234567９', false], ['00000009', false]]) { const o = { te19: v }; repairTe19(o); assert.equal('te19' in o, k, String(v)); } const no = {}; repairTe19(no); assert.deepEqual(no, {}); delete SCRIPTS.c19b_zz; STORY_SCRIPTS.delete('c19b_zz');
});
console.log(JSON.stringify({ ok: !process.exitCode, ...out })); process.exit();
void quiet;
