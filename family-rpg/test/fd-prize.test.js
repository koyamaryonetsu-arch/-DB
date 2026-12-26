// 家族ダンジョンの ごほうび: だれが 何を 手に 入れたか（world/fd-rewards.js・client/fd-prize.js）。中身・量・決まりは 前と 同じ
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LOBBY, FD_LIST, markClear } from '../public/js/shared/data/family-dungeon.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { FD_NIGHT_PRIZES, FD_TITLES } from '../public/js/shared/data/fd-night.js';
import { FD_STORM_RIDE } from '../public/js/shared/data/fd-storm.js';
import { FD_IN, HALL_ROOM, LOBBY_ROOM } from '../public/js/shared/maps/family-dungeon.js';
import { startFdRun, endFd, leaveFd, fdInside, takeAndLeave, FD_GAMES } from '../public/js/shared/world/family-dungeon.js';
import { rewardsAgain } from '../public/js/shared/world/fd-rewards.js';
import { NEWS } from '../public/js/shared/data/news.js';
import { answers } from './qb-helpers.js';
import { crew, tick } from './famdun-play.js';

const got = (b, k) => b.msgs.filter((m) => m.t === 'fdPrize' && m.k === k), clone = (o) => JSON.parse(JSON.stringify(o));
async function hall(seed, n, game = 'chase', star = 1, old = []) {
  const { world, bots } = await crew(seed, n); bots.forEach((b, i) => { b.s.conn.fdz = !old.includes(i); b.s.char.vehicles = ['horse']; b.s.char.quests = { ...(b.s.char.quests || {}), fdSeen: 1 }; world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); for (const d of FD_LIST) if (star > 1) markClear(b.s.char, d, star - 1); });
  const run = startFdRun(world, bots.map((b) => b.s), game, star); assert.ok(run); await tick(world, bots, 3); return { world, bots, run };
}
const finish = async (o, ms = 83000) => { endFd(o.world, o.run, { ms }); for (let i = 0; i < 300 && o.run.hall.ph !== 'chest'; i++) await tick(o.world, o.bots); };
async function open(o, b) { for (let x = HALL_ROOM.x + 2; x < HALL_ROOM.x + 13 && !o.run.hall.got.has(b.s.charId); x += 0.8) { o.world.placeSession(b.s, b.s.map, x, HALL_ROOM.y + 4.6, 'up', true); b.send({ t: 'interact', kind: 'tile', x, y: HALL_ROOM.y + 3.6 }); await tick(o.world, o.bots); } assert.ok(o.run.hall.got.has(b.s.charId)); }
const bag = (c) => { const m = {}; for (const e of c.items) m[e.id] = (m[e.id] || 0) + e.n; return m; };
// 札の 中身が、本当に ふえた 物と 同じ
function same(row, was, c) { const a = bag(was), b = bag(c), plus = {}; for (const id in b) if (b[id] !== (a[id] || 0)) plus[id] = b[id] - (a[id] || 0); const told = {}; for (const [id, n] of row.it) told[id] = (told[id] || 0) + n; assert.deepEqual(told, plus); assert.equal(row.g, c.gold - was.gold); }

test('3つの 扉: 開けた 本人には 大きな 窓・家族には 札。中身は 本当に ふえた 物。全員が 開けると 1枚が 全員へ（先に 広間へ 出た 人にも）', async () => {
  for (const game of ['chase', 'side', 'race']) for (const n of [2, 5]) {
    const o = await hall(800 + n, n, game), { world, bots, run } = o; await finish(o);
    for (const [i, b] of bots.entries()) {
      const was = clone(b.s.char); await open(o, b); const me = got(b, 'me'); assert.equal(me.length, 1); same(me[0].row, was, b.s.char); assert.equal(me[0].row.n, b.s.char.name); assert.ok(me[0].row.bg > 0 && me[0].row.f === 1 && me[0].row.it.some((e) => e[2] === 'big')); assert.ok(!b.msgs.some((m) => m.t === 'toast' && /を手に入れた！/.test(m.text)), '同じ 事を 文で くり返さない');
      for (const m of bots) if (m !== b) assert.equal(got(m, 'one').filter((e) => e.row.c === b.s.charId).length, 1);
      if (!i) { assert.equal(got(b, 'all').length, 0); leaveFd(world, b.s); }
    }
    await tick(world, bots, 60);
    for (const b of bots) { const l = got(b, 'all'); assert.equal(l.length, 1, `${game} ${n}`); const a = l[0].all; assert.deepEqual(a.rows.map((r) => r.c).sort(), bots.map((q) => q.s.charId).sort()); assert.ok(a.rows.every((r) => r.g > 0 && r.look && !r.no)); assert.ok(a.name && a.star === '★1' || a.star); assert.ok(a.time); }
    // 新記録の 印は その 人にだけ
    if (game !== 'race') assert.ok(got(bots[0], 'all')[0].all.rows.every((r) => r.rec === '1分23秒'));
    await tick(world, bots, 60); assert.equal(got(bots[0], 'all').length, 1, '1回だけ');
  }
});
test('印: 2回目の 日は 大きい 印なし・新記録で ない 人は 印なし・★4と ★5の 初めての 帽子・称号・乗り物', async () => {
  const o = await hall(810, 2, 'chase', 1), [A, B] = o.bots; const D = FD_LIST[0]; A.s.char.quests = { ...A.s.char.quests, fdBest: { [`${D.id}1`]: 10 } }; markClear(A.s.char, D, 1); await finish(o); await open(o, A); await open(o, B); await tick(o.world, o.bots, 60);
  const r = Object.fromEntries(got(A, 'all')[0].all.rows.map((e) => [e.c, e])); assert.ok(r[A.s.charId].rec === undefined && !r[A.s.charId].f); assert.ok(r[B.s.charId].rec && r[B.s.charId].f);
  leaveFd(o.world, A.s); leaveFd(o.world, B.s); await tick(o.world, o.bots, 1400); const run = startFdRun(o.world, [A.s, B.s], 'chase', 1); const p = { world: o.world, bots: o.bots, run }; await finish(p); await open(p, A); const m = got(A, 'me').at(-1).row; assert.ok(!m.bg && m.it.every((e) => e[2] === ''));
  for (const star of [4, 5]) { const q = await hall(811 + star, 2, 'chase', star), b = q.bots[0]; await finish(q); await open(q, b); const row = got(b, 'me')[0].row; assert.ok(row.it.some((e) => e[0] === FD_NIGHT_PRIZES[star] && e[2] === 'first')); assert.equal(row.ttl, FD_TITLES[star]); assert.equal(row.ride, star > 4 ? FD_STORM_RIDE : undefined); }
});
test('切れて いた 人・見る 前に 切れた 人は、もどると 出る。閉じた あとは もう 出ない。まだの 人が いる 時は、長く たつと 開けた 人へ 先に', async () => {
  const o = await hall(820, 3), [A, B, C] = o.bots; await finish(o); await open(o, A); const me = got(A, 'me')[0];
  const n = A.msgs.length; rewardsAgain(o.world, A.s); assert.deepEqual(A.msgs.slice(n).filter((m) => m.t === 'fdPrize'), [me], '見る 前に 切れた'); A.send({ t: 'fdSeen', k: 'me', id: me.id }); rewardsAgain(o.world, A.s); assert.equal(got(A, 'me').length, 2);
  await open(o, B); await tick(o.world, o.bots, 960); assert.ok(got(A, 'all')[0]?.all.part && got(B, 'all').length === 1); assert.equal(got(C, 'all').length, 0); assert.ok(got(A, 'all')[0].all.rows.find((r) => r.c === C.s.charId).no); A.send({ t: 'fdSeen', k: 'all', id: o.run.id });
  C.s.away = true; await tick(o.world, o.bots, 60); const last = got(A, 'all').at(-1).all; assert.ok(!last.part && got(A, 'all').length === 2); C.s.away = false;
  await open(o, C); await tick(o.world, o.bots, 60); assert.ok(got(C, 'all').at(-1).all.rows.every((r) => !r.no)); const k = C.msgs.length; C.send({ t: 'fdSeen', k: 'all', id: o.run.id }); rewardsAgain(o.world, C.s); assert.equal(C.msgs.slice(k).filter((m) => m.t === 'fdPrize').length, 0);
  // 広間の ポルカから 見直す
  leaveFd(o.world, A.s); answers(A, [['もう一度見る', 0]]); const { FD_HOOKS } = await import('../public/js/shared/data/story-fd.js'), { ScriptRun } = await import('../public/js/shared/world/scripts.js'); new ScriptRun(o.world, A.s, [A.s], [['call', (run) => FD_HOOKS.guide(run)]], {}).start(); await tick(o.world, o.bots, 40); assert.ok(got(A, 'all').at(-1).all.again && !A.s.busy); void LOBBY_ROOM;
});
test('前の 版の 画面: 新しい 知らせは 送らず、今までの 文が 出る。家族の 1枚には その 人の 分も。練習は 何も 出ない。勝って すぐ「やめる」人も 1枚に', async () => {
  const o = await hall(830, 2, 'side', 1, [1]), [A, B] = o.bots; await finish(o); await open(o, B); assert.equal(B.msgs.filter((m) => m.t === 'fdPrize').length, 0); assert.ok(B.msgs.some((m) => m.t === 'toast' && /を手に入れた！/.test(m.text))); assert.equal(got(A, 'one').length, 1); await open(o, A); await tick(o.world, o.bots, 60); assert.equal(got(A, 'all')[0].all.rows.length, 2); assert.equal(B.msgs.filter((m) => m.t === 'fdPrize').length, 0);
  const p = await hall(831, 1); leaveFd(p.world, p.bots[0].s); const run = startFdRun(p.world, [p.bots[0].s], 'chase', 1, true); endFd(p.world, run, { ms: 9000 }); await tick(p.world, p.bots, 100); assert.equal(p.bots[0].msgs.filter((m) => m.t === 'fdPrize').length, 0);
  const q = await hall(832, 2, 'side'), [X, Y] = q.bots; takeAndLeave(q.world, q.run, X.s, { ms: 50000 }); assert.equal(got(X, 'me').length, 1); assert.equal(got(Y, 'one').length, 1); await tick(q.world, q.bots, 60); assert.equal(got(X, 'all').length, 0); assert.equal(fdInside(q.world, q.run).length, 1); await finish(q); await open(q, Y); await tick(q.world, q.bots, 60); assert.deepEqual([X, Y].map((b) => got(b, 'all').at(-1).all.rows.filter((r) => !r.no).length), [2, 2]); assert.ok(FD_GAMES.side);
});
test('画面: ならべる 順・お知らせの 長さ', async () => {
  const { prizeList } = await import('../public/js/client/fd-prize.js'); const l = prizeList({ it: [['jou_herb', 2, ''], ['seed_hp', 1, 'big'], ['fdf_kurohat', 1, 'first']], g: 14000, bg: 6000, ttl: 'あ', ride: FD_STORM_RIDE });
  assert.deepEqual(l.map((e) => e.kind + e.mark), ['ridefirst', 'itemfirst', 'titlefirst', 'itembig', 'item', 'goldbig']); assert.equal(l.at(-1).name, '14,000G'); assert.equal(l[1].name, ITEMS.fdf_kurohat.name);
  const e = NEWS.find((n) => n.id === 'fd-prize'); assert.ok(e && e.title.length <= 14 && e.text.replace(/\n/g, '').length <= 170 && e.text.split('\n').length <= 4);
});
test('画面: 待って いる 間に ほかの 人で 始めたら、前の 人の 窓は 出ない（見た 事にも しない）。もとの 人・新しい 人の 分は 出る。出て いる 間に 新しい 分が 来ても 1つずつ', async () => {
  const { fdPrizeMsg } = await import('../public/js/client/fd-prize.js'), doc = globalThis.document; globalThis.document = { getElementById: () => null, querySelector: () => null, body: { classList: { contains: () => false } } };
  try {
    const shown = [], sent = [], g = { state: 'field', input: { busy: false }, lastCharId: 'a', net: { send: (m) => sent.push(m) } }, nap = () => new Promise((r) => setTimeout(r, 1)), open = async (_, o) => { shown.push(`${o.who}:${o.k}`); return true; };
    const me = (c) => ({ t: 'fdPrize', k: 'me', id: `f1:${c}`, row: { c, it: [] } }), all = { t: 'fdPrize', k: 'all', all: { id: 'f1', rows: [] } };
    g.state = 'title'; const p = fdPrizeMsg(g, me('a'), nap, open); await fdPrizeMsg(g, all, nap, open); await nap(); g.lastCharId = 'b'; g.state = 'field'; await p; assert.deepEqual([shown, sent], [[], []], '前の 人の 分');
    // 同じ 組に いた 2人目の 1枚（冒険の id は 同じ）は 出る
    g.state = 'title'; g.lastCharId = 'a'; const q = fdPrizeMsg(g, all, nap, open); g.lastCharId = 'b'; await fdPrizeMsg(g, me('b'), nap, open); await fdPrizeMsg(g, all, nap, open); g.state = 'field'; await q; assert.deepEqual(shown, ['b:me', 'b:all']); assert.deepEqual(sent.map((m) => m.k), ['me', 'all']);
    g.lastCharId = 'a'; await fdPrizeMsg(g, all, nap, open); assert.equal(shown.at(-1), 'a:all', 'もとの 人が もどった'); assert.equal(g.fdzOn, false);
    // 窓が 出て いる 間に 人が かわった: 見た 事に しない
    const n = sent.length; await fdPrizeMsg(g, all, nap, async () => { g.lastCharId = 'b'; return true; }); assert.equal(sent.length, n);
  } finally { globalThis.document = doc; }
});
test('画面: 終わりの 部屋に 入ると、出るかも しれない 見た目装備の 絵を 先に たのむ（★4からの 帽子・自分が 次に もらう 物が 先）', async () => {
  const { warmPrizes } = await import('../public/js/client/fd-prize.js'), { FD_LOOKS } = await import('../public/js/shared/data/items-fd.js'), asked = [], w = (l) => asked.push(l);
  const one = warmPrizes({ me: { quests: { fdLook: 1 } } }, { star: '★' }, w); assert.equal(one[0], FD_LOOKS[1]); assert.deepEqual([...one].sort(), [...FD_LOOKS].sort()); assert.deepEqual(asked, [one]);
  const five = warmPrizes({ me: {} }, { star: '★★★★★' }, w); assert.deepEqual(five.slice(0, 2), [FD_NIGHT_PRIZES[5], FD_LOOKS[0]]); assert.equal(new Set(five).size, five.length); assert.equal(warmPrizes({ me: { quests: { fdLook: 1023 } } }, null, w).length, FD_LOOKS.length);
});
test('とりで: はじめの 案内は 丸い ボタンに かくれない 高さへ・名前は ハートの 列の 所だけ うすく', async () => {
  const { clearY, nameAlpha } = await import('../public/js/client/famact-buttons.js');
  assert.equal(clearY([], 360, 800, 576, 340, 22), 576); assert.equal(clearY([{ x: 330, y: 700, r: 37 }], 360, 800, 576, 340, 22), 576, 'かからない 時は そのまま');
  const put = [{ x: 315, y: 660, r: 39 }, { x: 230, y: 700, r: 39 }, { x: 318, y: 573, r: 37 }, { x: 228, y: 610, r: 33 }], y = clearY(put, 360, 800, 576, 340, 22); assert.ok(y < 576 && put.every((b) => Math.abs(b.y - y) >= 11 + b.r), String(y));
  assert.equal(clearY(put.slice(2, 3), 360, 800, 576, 60, 22), 576, '細い 文は 横に ならぶ'); assert.equal(clearY([{ x: 180, y: 200, r: 40 }], 360, 800, 210, 340, 22), 210, '上の 列までは 上げない');
  // 画面の はしの しるし（★5の 鉄球）: ボタンに かくれない 所まで 横へ よせる
  const { besides } = await import('../public/js/client/famact-buttons.js'), yoko = [{ x: 783, y: 281, r: 39 }, { x: 705, y: 325, r: 39 }, { x: 783, y: 195, r: 37 }, { x: 705, y: 243, r: 33 }], bx = besides(yoko, 811, 307, 34, -1);
  assert.ok(bx < 705 && bx > 422 && yoko.every((b) => Math.hypot(b.x - bx, b.y - 307) >= b.r + 34), String(bx)); assert.equal(besides(yoko, 811, 80, 34, -1), 811, 'かからない 時は そのまま'); assert.equal(besides([], 811, 307, 34, -1), 811);
  const left = yoko.map((b) => ({ ...b, x: 844 - b.x })); assert.ok(Math.abs(besides(left, 33, 307, 34, 1) - (844 - bx)) < 1e-6, '左手用');
  const box = { w: 150, h: 90 }; assert.deepEqual([nameAlpha(null, 0, 0), nameAlpha(box, 40, 60), nameAlpha(box, 200, 60), nameAlpha(box, 40, 160)], [1, 0.25, 1, 1]);
});
