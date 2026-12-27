// 家族ダンジョンの ごほうび: 1人ずつ 別の くじ（world/fd-loot.js）・自分の 分だけの 窓（world/fd-rewards.js・client/fd-prize.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LOBBY, FD_LIST, markClear } from '../public/js/shared/data/family-dungeon.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { FD_NIGHT_PRIZES, FD_TITLES } from '../public/js/shared/data/fd-night.js';
import { FD_STORM_RIDE } from '../public/js/shared/data/fd-storm.js';
import { FD_IN, HALL_ROOM, LOBBY_ROOM } from '../public/js/shared/maps/family-dungeon.js';
import { startFdRun, endFd, leaveFd, fdInside, takeAndLeave, FD_GAMES, fdEscape, joinFdRun } from '../public/js/shared/world/family-dungeon.js';
import { rewardsAgain } from '../public/js/shared/world/fd-rewards.js';
import { rollGoods, rollBig } from '../public/js/shared/world/fd-loot.js';
import { FD_GOODS, FD_SEEDS, FD_LUCK, luckOf, worthOf, goodsFor, eggLvOf } from '../public/js/shared/data/fd-loot.js';
import { fdPrize } from '../public/js/shared/world/family-dungeon.js';
import { prizeOf } from '../public/js/shared/data/family-dungeon.js';
import { gachaWorks, gachaPool, gachaOwned } from '../public/js/shared/data/gacha-r88.js';
import { EGG_BOX_MAX, eggPool } from '../public/js/shared/data/eggs.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { makeRng } from '../public/js/shared/rng.js';
import { NEWS } from '../public/js/shared/data/news.js';
import { addItem } from '../public/js/shared/stats.js';
import { answers } from './qb-helpers.js';
import { crew, tick } from './famdun-play.js';

const got = (b, k) => b.msgs.filter((m) => m.t === 'fdPrize' && m.k === k), clone = (o) => JSON.parse(JSON.stringify(o));
async function hall(seed, n, game = 'chase', star = 1, old = []) {
  const { world, bots } = await crew(seed, n); bots.forEach((b, i) => { b.s.conn.fdz = old.includes(i) ? i % 2 : 2; b.s.char.vehicles = ['horse']; b.s.char.quests = { ...(b.s.char.quests || {}), fdSeen: 1 }; world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); for (const d of FD_LIST) if (star > 1) markClear(b.s.char, d, star - 1); });
  const run = startFdRun(world, bots.map((b) => b.s), game, star); assert.ok(run); await tick(world, bots, 3); return { world, bots, run };
}
const finish = async (o, ms = 83000) => { endFd(o.world, o.run, { ms }); for (let i = 0; i < 300 && o.run.hall.ph !== 'chest'; i++) await tick(o.world, o.bots); };
async function open(o, b) { for (let x = HALL_ROOM.x + 2; x < HALL_ROOM.x + 13 && !o.run.hall.got.has(b.s.charId); x += 0.8) { o.world.placeSession(b.s, b.s.map, x, HALL_ROOM.y + 4.6, 'up', true); b.send({ t: 'interact', kind: 'tile', x, y: HALL_ROOM.y + 3.6 }); await tick(o.world, o.bots); } assert.ok(o.run.hall.got.has(b.s.charId)); }
const bag = (c) => { const m = {}; for (const e of c.items) m[e.id] = (m[e.id] || 0) + e.n; return m; };
const eggs = (c) => [...(c.eggs || []), ...(c.eggBox || [])];
// 窓の 中身が、本当に ふえた 物と 同じ
function same(row, was, c) {
  const a = bag(was), b = bag(c), plus = {}; for (const id in b) if (b[id] !== (a[id] || 0)) plus[id] = b[id] - (a[id] || 0);
  const told = {}; for (const [id, n] of row.it) told[id] = (told[id] || 0) + n; assert.deepEqual(told, plus); assert.equal(row.g, c.gold - was.gold);
  const old = new Set(eggs(was).map((e) => e.id)); assert.deepEqual((row.egg || []).map((e) => [e.id, e.theme, e.rar]).sort(), eggs(c).filter((e) => !old.has(e.id)).map((e) => [e.id, e.theme, e.rar]).sort());
}
const goodsOf = (row) => row.it.filter(([id, , m]) => !m && FD_GOODS.includes(id)).map(([id]) => id);

test('3つの 扉: 開けた 本人にだけ 大きな 窓。中身は 本当に ふえた 物。家族へは、だれが 何を もらったかを 1つも 送らない。時間・新記録・初めての クリアの 印は 自分の 窓に', async () => {
  for (const game of ['chase', 'side', 'race']) for (const n of [2, 5]) {
    const o = await hall(800 + n, n, game), { world, bots } = o, rows = []; await finish(o);
    for (const b of bots) {
      const was = clone(b.s.char), at = bots.map((q) => q.msgs.length); await open(o, b); await tick(world, bots, 60);
      const me = got(b, 'me'); assert.equal(me.length, 1); const { row } = me[0]; rows.push(row); same(row, was, b.s.char); assert.ok(row.bg > 0 && row.f === 1 && row.c === b.s.charId && me[0].name && me[0].star && me[0].time);
      assert.ok([...row.it, ...(row.egg || []).map((e) => [, , e.mark])].filter((e) => e[2] === 'big').length >= 3, '前からの 種・見た目装備 ＋ くじ');
      if (game !== 'race') assert.equal(row.rec, '1分23秒');
      assert.ok(!b.msgs.some((m) => m.t === 'toast' && /を手に入れた！/.test(m.text)), '同じ 事を 文で くり返さない');
      const ids = [...row.it.map((e) => e[0]), ...(row.egg || []).map((e) => e.id)];
      bots.forEach((q, i) => { if (q === b) return; for (const m of q.msgs.slice(at[i])) { assert.notEqual(m.t, 'fdPrize'); const t = JSON.stringify(m); assert.ok(!ids.some((id) => t.includes(`"${id}"`)), `${m.t} に 家族の 物`); if (m.t === 'toast') assert.ok(!/手に入れた/.test(m.text)); } });
    }
    await tick(world, bots, 1000); for (const b of bots) assert.deepEqual(b.msgs.filter((m) => m.t === 'fdPrize').map((m) => m.k), ['me'], '一覧も 札も ない');
    // 同じ 回の 家族は ちがう 物
    const all = rows.flatMap((r) => [...goodsOf(r), ...r.it.filter((e) => e[3] === 'g' || /^fdf_/.test(e[0])).map((e) => ITEMS[e[0]].orig || e[0]), ...(r.egg || []).map((e) => e.theme)]); assert.equal(new Set(all).size, all.length, `${game} ${n}: ${all}`);
  }
});
test('印: 2回目の 日は 大きい 印なし・新記録で ない 人は 印なし・★4と ★5の 初めての 帽子・称号・乗り物', async () => {
  const o = await hall(810, 2, 'chase', 1), [A, B] = o.bots; const D = FD_LIST[0]; A.s.char.quests = { ...A.s.char.quests, fdBest: { [`${D.id}1`]: 10 } }; markClear(A.s.char, D, 1); await finish(o); await open(o, A); await open(o, B);
  const a = got(A, 'me')[0], b = got(B, 'me')[0]; assert.ok(a.row.rec === undefined && !a.row.f && a.time === '1分23秒'); assert.ok(b.row.rec && b.row.f);
  leaveFd(o.world, A.s); leaveFd(o.world, B.s); await tick(o.world, o.bots, 1400); const run = startFdRun(o.world, [A.s, B.s], 'chase', 1); const p = { world: o.world, bots: o.bots, run }; await finish(p); await open(p, A); const m = got(A, 'me').at(-1).row; assert.ok(!m.bg && m.it.every((e) => e[2] === '') && m.it.length + (m.egg || []).length === 1);
  for (const star of [4, 5]) { const q = await hall(811 + star, 2, 'chase', star), b = q.bots[0]; await finish(q); await open(q, b); const row = got(b, 'me')[0].row; assert.ok(row.it.some((e) => e[0] === FD_NIGHT_PRIZES[star] && e[2] === 'first')); assert.equal(row.ttl, FD_TITLES[star]); assert.equal(row.ride, star > 4 ? FD_STORM_RIDE : undefined); }
});
test('見る 前に 切れた 人は、もどると 自分の 分が もう 一度。閉じた あとは もう 出ない。ポルカからも 自分の 分だけ', async () => {
  const o = await hall(820, 3), [A, B] = o.bots; await finish(o); await open(o, A); const me = got(A, 'me')[0]; await open(o, B);
  const n = A.msgs.length; rewardsAgain(o.world, A.s); assert.deepEqual(A.msgs.slice(n).filter((m) => m.t === 'fdPrize'), [me], '見る 前に 切れた'); A.send({ t: 'fdSeen', k: 'me', id: me.id }); rewardsAgain(o.world, A.s); assert.equal(got(A, 'me').length, 2);
  const had = clone(A.s.char.items); leaveFd(o.world, A.s); answers(A, [['もう一度見る', 0]]); const { FD_HOOKS } = await import('../public/js/shared/data/story-fd.js'), { ScriptRun } = await import('../public/js/shared/world/scripts.js'); const ask = async () => { new ScriptRun(o.world, A.s, [A.s], [['call', (run) => FD_HOOKS.guide(run)]], {}).start(); await tick(o.world, o.bots, 40); };
  await ask(); assert.deepEqual(got(A, 'me').at(-1), { ...me, again: 1 }); assert.ok(!A.s.busy); assert.deepEqual(A.s.char.items, had, '見るだけ');
  A.s.conn.fdz = 1; const k = A.msgs.length; await ask(); assert.ok(!A.msgs.slice(k).some((m) => m.t === 'fdPrize')); void LOBBY_ROOM;
});
test('前の 版の 画面（fdz が ない・1）: 窓は 送らず、文で ぜんぶ 分かる。練習は 何も 出ない。勝って すぐ「やめる」人も 自分の 窓', async () => {
  const o = await hall(830, 4, 'side', 1, [1, 2]), [, B, C] = o.bots; await finish(o);
  for (const b of [B, C]) {
    const was = clone(b.s.char); await open(o, b); assert.equal(b.msgs.filter((m) => m.t === 'fdPrize').length, 0); const t = b.msgs.filter((m) => m.t === 'toast' && /を手に入れた！/.test(m.text)); assert.equal(t.length, 1);
    const a = bag(was); for (const [id, n] of Object.entries(bag(b.s.char))) if (n !== (a[id] || 0)) assert.ok(t[0].text.includes(ITEMS[id].name), id); if (eggs(b.s.char).length > eggs(was).length) assert.ok(/の卵（/.test(t[0].text));
  }
  const p = await hall(831, 1); leaveFd(p.world, p.bots[0].s); const was = clone(p.bots[0].s.char), run = startFdRun(p.world, [p.bots[0].s], 'chase', 1, true); endFd(p.world, run, { ms: 9000 }); await tick(p.world, p.bots, 100); assert.equal(p.bots[0].msgs.filter((m) => m.t === 'fdPrize').length, 0); assert.deepEqual([bag(p.bots[0].s.char), p.bots[0].s.char.gold, eggs(p.bots[0].s.char)], [bag(was), was.gold, eggs(was)]);
  const q = await hall(832, 2, 'side'), [X, Y] = q.bots; takeAndLeave(q.world, q.run, X.s, { ms: 50000 }); assert.equal(got(X, 'me').length, 1); assert.ok(got(X, 'me')[0].row.rec); assert.equal(Y.msgs.filter((m) => m.t === 'fdPrize').length, 0); const had = clone(X.s.char); await finish(q); await open(q, Y); await tick(q.world, q.bots, 60); assert.equal(fdInside(q.world, q.run).length, 1); assert.deepEqual([bag(X.s.char), X.s.char.gold, eggs(X.s.char)], [bag(had), had.gold, eggs(had)], '1回の 冒険で 1つ'); assert.ok(FD_GAMES.side);
});

// ───── くじ（わりあい・値打ち・ぜんぶ 持って いる・いっぱい）─────
const all = () => gachaWorks().flatMap((w) => gachaPool(w).all);
const fill = (c) => { c.eggs = []; c.eggBox = []; for (let i = 0; i < EGG_BOX_MAX + 3; i++) (i < 3 ? c.eggs : c.eggBox).push({ id: `x${i}`, theme: 'ice', rar: 'n', lv: 1, steps: 0, need: 999, at: 1 }); };
test('ふだんの 品: 値打ちは 前の 上薬草と 同じ くらい。小さな 当たりは ★1 3%〜★5 10%（ガチャガチャの 品・卵 それぞれ）、短い 遊びは part ぶん', async () => {
  const { world, bots } = await crew(840, 1), base = clone(bots[0].s.char); world.rng = makeRng(4242); assert.deepEqual([FD_LUCK[0], FD_LUCK[4]], [0.03, 0.1]);
  for (const [star, part] of [[1, 1], [2, 1], [3, 1], [5, 1], [1, 0.6], [5, 0.6]]) {
    const mats = prizeOf(star, part).mats, old = mats.reduce((a, [id, n]) => a + worthOf(id) * n, 0), N = 6000, hit = { gacha: 0, egg: 0, goods: 0 }; let worth = 0; const kinds = new Set();
    for (let i = 0; i < N; i++) { const c = { ...base, items: [], eggs: [], eggBox: [] }, row = { it: [] }, k = rollGoods(world, c, row, { star, part, mats }, new Set()); hit[k]++; assert.equal(row.it.length + (row.egg || []).length, 1); if (k === 'goods') { const [id, n] = row.it[0]; worth += worthOf(id) * n; kinds.add(id); } }
    const p = luckOf(star, part), near = (x) => Math.abs(x / N - p) < 4 * Math.sqrt((p * (1 - p)) / N); assert.ok(near(hit.gacha) && near(hit.egg), `★${star} ${part}: ${JSON.stringify(hit)} ${p}`);
    assert.ok(Math.abs(worth / hit.goods / old - 1) < 0.05, `★${star} ${part}: ${worth / hit.goods} ${old}`); assert.ok(kinds.size >= 10);
    const t = goodsFor(old); assert.ok(t.lo.length && t.hiP >= 0 && t.hiP <= 1);
  }
});
test('今日の 大きい ごほうび: お金・種・見た目装備は 前の まま、くじが かならず 1つ。ガチャガチャは まだ ない 物だけ・店の「次は 名品」の 数えは そのまま。同じ 日の 2回目は なし', async () => {
  const { world, bots } = await crew(841, 1), s = bots[0].s, c = s.char, t0 = world.now, kinds = { g: 0, egg: 0, seed: 0 }; c.gacha = { yaiba: 7 }; const pity = clone(c.gacha);
  for (let d = 0; d < 60; d++) {
    world.now = () => t0.call(world) + d * 86400000; c.eggs = []; c.eggBox = []; const own = gachaOwned(c), g = c.gold, r = fdPrize(world, s, 3), P = prizeOf(3), big = r.row.it.filter((e) => e[2] === 'big');
    assert.equal(c.gold - g, P.gold + P.big.gold); assert.deepEqual(big[0].slice(0, 2), P.big.item); assert.equal(!!r.look, d < 6);
    const luck = [...big.slice(1).filter(([id]) => !/^fdf_/.test(id)), ...(r.row.egg || []).filter((e) => e.mark === 'big')]; assert.equal(luck.length, 1, `${d}`); const [w] = luck; if (w.theme) kinds.egg++; else if (w[3] === 'g') kinds.g++; else { kinds.seed++; assert.ok(FD_SEEDS.includes(w[0]) && w[1] === P.big.item[1]); }
    for (const e of r.row.it) if (e[3] === 'g') { const o = ITEMS[e[0]].orig || e[0]; assert.ok(!own.has(o), o); assert.ok(all().includes(o)); }
    const again = fdPrize(world, s, 3); assert.ok(!again.big && again.row.it.every((e) => e[2] !== 'big') && again.row.it.length + (again.row.egg || []).length === 1);
  }
  assert.ok(kinds.g > 15 && kinds.egg > 10 && kinds.seed > 4, JSON.stringify(kinds)); assert.deepEqual(c.gacha, pity);
});
test('ガチャガチャを ぜんぶ 持って いる・卵が いっぱい・両方の 時も、かわりの 良い 物が 出る（はずれなし。卵は あふれない）', async () => {
  const { world, bots } = await crew(842, 1), base = clone(bots[0].s.char), full = all().map((id) => ({ id, n: 1 }));
  for (const [name, items, eggsFull, ok] of [['ガチャ', full, false, ['egg', 'seed']], ['卵', [], true, ['gacha', 'seed']], ['両方', full, true, ['seed']]]) for (let i = 0; i < 40; i++) {
    const c = { ...clone(base), items: clone(items) }; if (eggsFull) fill(c); const row = { it: [] }, n = eggs(c).length, k = rollBig(world, c, row, 2, new Set()); assert.ok(ok.includes(k), `${name} ${k}`); assert.equal(row.it.length + (row.egg || []).length, 1); assert.equal(eggs(c).length, n + (k === 'egg' ? 1 : 0)); if (k !== 'egg') assert.ok(c.items.some((e) => e.id === row.it[0][0]));
  }
  const c = clone(base); c.eggs = []; c.eggBox = []; fill(c); c.eggBox.pop(); const row = { it: [] }; let k; for (let i = 0; i < 200 && k !== 'egg'; i++) k = rollBig(world, c, row, 1, new Set()); assert.equal(row.egg[0].box, 1, '預かり所へ 送った 事も 分かる');
});
test('まだ 物語で 見て いない 物の 名前を 出さない: ふだんの 品は はじめの ほうの 物だけ・卵の レベルは 進み具合の 上限まで', () => {
  for (const id of FD_GOODS) { assert.ok(ITEMS[id] && ['use', 'mat'].includes(ITEMS[id].type), id); assert.ok(!/^(c\d|qv_|tm_|p6_|a\d_|kumo|hane)/.test(id) && !/^seed_|_nut$/.test(id), id); }
  assert.deepEqual([eggLvOf({ level: 5 }), eggLvOf({ level: 99 }), eggLvOf({ level: 99, flags: { c4_clear: true } }), eggLvOf({ level: 99, flags: { c6_past: true } }), eggLvOf({ level: 99, flags: { c6_past: true, c8_solitus: true } }), eggLvOf({})], [5, 10, 20, 40, 50, 1]);
  const names = (lv) => ['lava', 'ice', 'earth', 'bolt', 'water', 'wind', 'dark', 'forest', 'light', 'machine'].flatMap((t) => ['n', 'r', 'sr'].flatMap((r) => eggPool(t, r, lv))); assert.ok(names(10).every((sp) => MONSTERS[sp]));
});
test('画面: ならべる 順・お知らせの 長さ', async () => {
  const { prizeList } = await import('../public/js/client/fd-prize.js'); const l = prizeList({ egg: [{ id: 'e', theme: 'lava', rar: 'r', mark: 'big', box: 1 }], it: [['jou_herb', 2, ''], ['seed_hp', 1, 'big'], ['fdf_kurohat', 1, 'first']], g: 14000, bg: 6000, ttl: 'あ', ride: FD_STORM_RIDE });
  assert.deepEqual(l.map((e) => e.kind + e.mark), ['ridefirst', 'itemfirst', 'titlefirst', 'eggbig', 'itembig', 'item', 'goldbig']); assert.equal(l.at(-1).name, '14,000G'); assert.equal(l[1].name, ITEMS.fdf_kurohat.name);
  assert.deepEqual([l[0].sub, l[1].sub, l[2].sub, l[3].name, l[3].sub, l[3].note, l[5].sub], ['乗り物', '見た目の装備・頭', '称号', '炎の卵', '魔物の卵・レア', '卵の預かり所へ送った', '道具']);
  const { kindOf } = await import('../public/js/client/fd-prize.js'); for (const id of gachaWorks().flatMap((w) => gachaPool(w).all)) assert.ok(/^ガチャガチャの品・./.test(kindOf(id, true)), id);
  for (const e of ['fd-prize', 'fd-loot'].map((id) => NEWS.find((n) => n.id === id))) assert.ok(e && e.title.length <= 14 && e.text.replace(/\n/g, '').length <= 170 && e.text.split('\n').length <= 4);
});
test('画面: 待って いる 間に ほかの 人で 始めたら、前の 人の 窓は 出ない（見た 事にも しない）。もとの 人・新しい 人の 分は 出る。出て いる 間に 新しい 分が 来ても 1つずつ', async () => {
  const { fdPrizeMsg } = await import('../public/js/client/fd-prize.js'), doc = globalThis.document; globalThis.document = { getElementById: () => null, querySelector: () => null, body: { classList: { contains: () => false } } };
  try {
    const shown = [], sent = [], g = { state: 'field', input: { busy: false }, lastCharId: 'a', net: { send: (m) => sent.push(m) } }, nap = () => new Promise((r) => setTimeout(r, 1)), open = async (_, o) => { shown.push(`${o.who}:${o.k}`); return true; };
    const me = (c, id = 'f1') => ({ t: 'fdPrize', k: 'me', id: `${id}:${c}`, row: { c, it: [] } });
    g.state = 'title'; const p = fdPrizeMsg(g, me('a'), nap, open); await nap(); g.lastCharId = 'b'; g.state = 'field'; await p; assert.deepEqual([shown, sent], [[], []], '前の 人の 分');
    g.state = 'title'; g.lastCharId = 'a'; const q = fdPrizeMsg(g, me('a'), nap, open); g.lastCharId = 'b'; await fdPrizeMsg(g, me('b'), nap, open); g.state = 'field'; await q; assert.deepEqual(shown, ['b:me']); assert.deepEqual(sent, [{ t: 'fdSeen', k: 'me', id: 'f1:b' }]);
    g.lastCharId = 'a'; await fdPrizeMsg(g, me('a'), nap, open); assert.equal(shown.at(-1), 'a:me', 'もとの 人が もどった'); assert.equal(g.fdzOn, false);
    // 前の 版の サーバーから 来る 家族の 分は 出さない
    const k = shown.length; await fdPrizeMsg(g, { t: 'fdPrize', k: 'one', row: { c: 'b', it: [] } }, nap, open); await fdPrizeMsg(g, { t: 'fdPrize', k: 'all', all: { id: 'f1', rows: [] } }, nap, open); assert.equal(shown.length, k);
    // 出て いる 間に、同じ 物が もう 一度（つなぎ直し）→ 1回だけ。次の 冒険の 分 → つづけて 出る
    let m = 0; await fdPrizeMsg(g, me('a', 'f2'), nap, async (_, o) => { shown.push(o.id); if (!m++) { await fdPrizeMsg(g, me('a', 'f2'), nap, open); await fdPrizeMsg(g, me('a', 'f3'), nap, open); } return true; }); assert.deepEqual(shown.slice(k), ['f2:a', 'f3:a']);
    // 窓が 出て いる 間に 人が かわった: 見た 事に しない
    const n = sent.length; await fdPrizeMsg(g, me('a', 'f4'), nap, async () => { g.lastCharId = 'b'; return true; }); assert.equal(sent.length, n);
  } finally { globalThis.document = doc; }
});
test('画面: 終わりの 部屋に 入ると、出るかも しれない 見た目装備の 絵を 先に たのむ（★4からの 帽子・自分が まだ もって いない 物が 先）', async () => {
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

// ───── 宝箱を 開けずに 部屋を 出る ─────
const outs = { // 出る 道: 下の 扉（または「帰る」）・糸・リレミト・その場で 出される（どれも leaveFd を 通る）
  door: async (o, b) => { const { FD_HOOKS } = await import('../public/js/shared/data/story-fd.js'); await FD_HOOKS.out({ world: o.world, init: b.s, runSteps: async ([[, , , [, home]]]) => home[0][1]() }); await tick(o.world, o.bots, 2); },
  thread: async (o, b) => { addItem(b.s.char, 'guide_thread', 1); b.s.busy = null; b.send({ t: 'menu', action: 'useItem', id: 'guide_thread' }); await tick(o.world, o.bots, 2); },
  exit: async (o, b) => { fdEscape(o.world, b.s); await tick(o.world, o.bots, 2); }, // リレミト（world/field27.js）
  leave: async (o, b) => { leaveFd(o.world, b.s); await tick(o.world, o.bots, 2); },
};
test('終わりの 部屋で 宝箱を 開けずに 出ても、中身は 1回だけ もらえて 窓も 出る（3つの 扉・どの 道でも）。開けた 人・入り直した 人は 二重に ならない', async () => {
  for (const game of ['chase', 'side', 'race']) for (const [how, go] of Object.entries(outs)) {
    const o = await hall(900, 2, game), { world, bots: [A, B] } = o, t = `${game} ${how}`; await finish(o); await open(o, B); const was = clone(A.s.char), b0 = clone(B.s.char); await go(o, A);
    assert.equal(A.s.map, FD_LOBBY, t); assert.equal(got(A, 'me').length, 1, t); const { row } = got(A, 'me')[0]; same(row, was, A.s.char); assert.ok(row.g > 0 && row.bg > 0 && row.f === 1, t); assert.ok(o.run.hall.got.has(A.s.charId));
    const a1 = clone(A.s.char); joinFdRun(world, o.run, A.s); await tick(world, o.bots, 2); assert.notEqual(A.s.map, FD_LOBBY); await go(o, A); assert.equal(got(A, 'me').length, 1, t); assert.deepEqual([A.s.char.gold, bag(A.s.char), eggs(A.s.char).length], [a1.gold, bag(a1), eggs(a1).length], t);
    await go(o, B); assert.equal(got(B, 'me').length, 1, t); assert.deepEqual([B.s.char.gold, bag(B.s.char)], [b0.gold, bag(b0)], `${t} 開けた 人`);
  }
});
test('勝った すぐ 後（終わりの 部屋の 前）に 帰っても もらえる。負けた・とちゅうの 時と 練習は、どの 道でも 何も なし', async () => {
  const win = { chase: (r) => { r.st.ph = 'won'; }, side: (r, now) => { Object.assign(r.st, { t0: now - 3e5, ph: 'win', win: now, boss: { ...(r.st.boss || {}), seg: { a: 0, b: 10, y: 4, x: 5, m: 'down', t: now, dur: 1e9 } } }); }, race: (r) => { Object.assign(r.st, { won: 1, part: 1, recs: new Set() }); } };
  for (const game of ['chase', 'side', 'race']) for (const [how, go] of Object.entries(outs)) {
    const t = `${game} ${how}`, o = await hall(930, 2, game), [A] = o.bots, was = clone(A.s.char), none = (b, c) => { assert.equal(got(b, 'me').length, 0, t); assert.deepEqual([b.s.char.gold, bag(b.s.char), b.s.char.quests.fdDay], [c.gold, bag(c), c.quests.fdDay], t); };
    await go(o, A); assert.equal(A.s.map, FD_LOBBY, t); none(A, was);
    joinFdRun(o.world, o.run, A.s); win[game](o.run, o.world.now()); await go(o, A); assert.equal(got(A, 'me').length, 1, `${t} 勝った`); same(got(A, 'me')[0].row, was, A.s.char); assert.ok(o.run.paid.has(A.s.charId));
    const { world, bots } = await crew(960, 2), [P] = bots; P.s.conn.fdz = 2; P.s.char.vehicles = ['horse']; world.placeSession(P.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); addItem(P.s.char, 'guide_thread', 1); const p0 = clone(P.s.char), run = startFdRun(world, [P.s], game, 1, true); await tick(world, bots, 3); assert.ok(P.s.prac); win[game](run, world.now()); await go({ world, bots, run }, P);
    assert.equal(P.s.map, FD_LOBBY, t); if (how === 'thread') assert.ok(bag(P.s.char).guide_thread >= 1); else none(P, p0); assert.equal(got(P, 'me').length, 0); assert.equal(P.s.char.gold, p0.gold);
  }
});

