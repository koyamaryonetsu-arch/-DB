// 第150回: 名前をつける（第5部。shared/land-names.js・world/land.js・台本の 1歩 ['nameLand', かぎ, …]）
//   世界に 1つの 名前・同時・とちゅうで 切れた 時・1回だけ かえる・地図と 目標の 文・引っこし・スマホとの 合わせ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { ScriptRun } from '../public/js/shared/world/scripts.js';
import { LAND, NAME_MAX, NAMES_CAP, PLACE_KEYS, FIND_KEYS, cleanLandName, cleanLand, mergeLand, useLand, landName, landEntry, landDefault, landIdeas, landPlate, fillLand } from '../public/js/shared/land-names.js';
import { putLandName, landMsg, landOf, namedBy } from '../public/js/shared/world/land.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { buildSyncOut, encodeSync } from '../public/js/shared/world/sync.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { makeRng } from '../public/js/shared/rng.js';
import { placeLabel } from '../public/js/client/ui/menu.js';
import { Bot, tickN } from './helpers.js';
import { fixedWorld, said, play } from './c9a-play.js';

async function join(world, name) {
  const bot = new Bot(world, name);
  await bot.login(); await bot.createAndPlay('warrior'); await bot.settle();
  return bot;
}
async function party(world, A, B) {
  A.send({ t: 'party', action: 'invite', sid: B.s.id });
  await tickN(world, 2); A.flushQueue(); B.flushQueue();
  B.send({ t: 'party', action: 'accept', from: A.s.id });
  await tickN(world, 2); A.flushQueue(); B.flushQueue();
}
const run = (world, bots, steps) => { const r = new ScriptRun(world, bots[0].s, bots.map((b) => b.s), steps, {}); r.start(); return r; };
const E = (n, by, t = 1, more = {}) => ({ n, by, t, ch: 0, ...more });

test('名前の 形: 8文字まで・しるしと すき間は ぬく・案は 8文字に 入る・案は 3つずつ・何も 書かなければ 1つめ', () => {
  assert.equal(NAME_MAX, 8);
  assert.equal(cleanLandName('  <大 足>「の」{海}岸 '), '大足の海岸');
  assert.equal([...cleanLandName('あいうえおかきくけこ')].length, 8);
  assert.equal(cleanLandName(null), '');
  for (const [k, L] of Object.entries(LAND)) {
    assert.ok(L.kind && L.before && L.ideas.length >= 3 && new Set(L.ideas).size === L.ideas.length, k);
    for (const n of L.ideas) assert.equal(cleanLandName(n), n, `${k}: ${n}`);
    assert.equal(landDefault(k), L.ideas[0]);
  }
  assert.deepEqual([PLACE_KEYS.slice(0, 5), FIND_KEYS.length], [['beach', 'camp', 'river', 'hill', 'cave'], 10]);
  assert.deepEqual(landIdeas('buddy'), ['ノッシ', 'ポコ', 'ツンツン']);
  assert.ok(!landIdeas('beach', 1).some((n) => landIdeas('beach').includes(n)) && !landIdeas('beach', 0, ['始まりの海岸']).includes('始まりの海岸'));
});

test('文の しるし: 名前・つけた 人・相棒。まだの 時は「名もない…」・立て札は つけた 人と またの名', () => {
  const land = { names: { beach: E('ハナの浜', 'ハナ', 1, { alt: { n: '大足の海岸', by: 'ソラ' } }) }, buddy: E('ポコ', 'リク') };
  assert.equal(fillLand('{n:beach}で、{buddy}と。（{by:beach}）', land), 'ハナの浜で、ポコと。（ハナ）');
  assert.equal(fillLand('{n:camp}の用意をしよう', land), '名もない野営地の用意をしよう');
  assert.equal(fillLand('{name}は、{n:cave}へ', null), '{name}は、大きな巻き貝へ');
  assert.equal(fillLand(undefined, land), undefined);
  assert.deepEqual(landPlate('beach', land).split('\n'), ['「ハナの浜」', '海岸の名前を付けた人：ハナ', 'またの名「大足の海岸」（ソラ）']);
  useLand(land);
  assert.equal(MAPS.c15a_beach.name, 'ハナの浜');
  useLand(null);
  assert.deepEqual([MAPS.c15a_beach.name, landName('buddy'), landEntry('beach')], ['名もない海岸', 'この子', null]);
});

test('合わせる 決まり: かえた 方 → 先に つけた 方 → 字の じゅん・まけた 名前は またの名・どちらの 順でも 同じ・何回でも 同じ', () => {
  const a = { names: { beach: E('ア浜', 'ソラ', 5), camp: E('先', 'ソラ', 3) }, buddy: E('ポコ', 'ソラ', 9) };
  const b = { names: { beach: E('イ浜', 'ハナ', 9, { ch: 1, alt: { n: 'ウ浜', by: 'パパ' } }), camp: E('後', 'ハナ', 4), river: E('川', 'ハナ') }, buddy: E('ノッシ', 'ハナ', 9) };
  const m = mergeLand(a, b);
  assert.deepEqual([m.names.beach.n, m.names.beach.alt], ['イ浜', { n: 'ア浜', by: 'ソラ' }]);
  assert.deepEqual([m.names.camp.n, m.names.camp.alt.n, m.names.river.n, m.buddy.n, m.buddy.alt.n], ['先', '後', '川', 'ノッシ', 'ポコ']);
  assert.deepEqual(mergeLand(b, a), m);
  assert.deepEqual(mergeLand(m, b), mergeLand(b, m));
  assert.deepEqual(mergeLand(m, m), m);
  assert.deepEqual(cleanLand({ names: { beach: E('ア', 'ソラ'), Nai: E('x', 'y'), camp: 'こわれた' }, buddy: { n: '' } }), { names: { beach: E('ア', 'ソラ') }, buddy: null });
  assert.equal(cleanLand({}), null);
});

test('1人: 案を 選ぶ・書く・後で・2回目は 聞かない・同じ 名前の 場所は 作れない・閉じて いる 間は 何も 送らない', async () => {
  const world = fixedWorld(15101), A = await join(world, 'ソラ');
  assert.deepEqual([landMsg(world), A.msgs.some((m) => m.land)], [{}, false]);
  A.landText = '';
  run(world, [A], [['nameLand', 'beach'], ['say', null, '「{n:beach}」']]);
  await play(A);
  assert.deepEqual([world.data.names.beach.n, world.data.names.beach.by, said(A, '「始まりの海岸」')], ['始まりの海岸', 'ソラ', true]);
  assert.ok(A.msgs.some((m) => m.t === 'land' && m.land.names.beach));
  const n = A.asked.length;
  run(world, [A], [['nameLand', 'beach']]);
  await play(A);
  assert.ok(A.asked.length === n && said(A, 'もう、名前がある'));
  run(world, [A], [['nameLand', 'hill', { skip: true }]]);
  await play(A);
  assert.equal(world.data.names.hill, undefined, '後で');
  let k = 0;
  A.landText = () => (k++ ? 'ソラの川' : '始まりの海岸');
  run(world, [A], [['nameLand', 'river']]);
  await play(A);
  assert.ok(world.data.names.river.n === 'ソラの川' && said(A, 'もう、海岸の名前だ'));
  // 名前の 数（まだ つけて いない 人から ならぶ）
  assert.equal(namedBy(landOf(world)).get('ソラ'), 2);
});

test('家族: だれが つけるか 聞く（まだの 人が 上）・えらばれた 人の 画面だけに 窓・切れたら 始めた 人が かわりに', async () => {
  const world = fixedWorld(15102), A = await join(world, 'ソラ'), H = await join(world, 'ハナ');
  await party(world, A, H);
  putLandName(world, 'beach', 'ア', 'ソラ');
  A.landText = 'ソラの村'; H.landText = 'ハナの村';
  run(world, [A, H], [['nameLand', 'camp']]);
  await play(A, { bots: [H] });
  const ask = A.msgs.flatMap((m) => m.steps || []).find((s) => s[0] === 'choice' && s[1] === 'だれが、名前を付ける？');
  assert.deepEqual(ask[2], ['ハナ', 'ソラ']);
  assert.deepEqual([world.data.names.camp.n, world.data.names.camp.by, (A.asked || []).length, H.asked.length], ['ハナの村', 'ハナ', 0, 1]);
  assert.ok(A.msgs.some((m) => m.t === 'script' && m.spectator && m.steps.some((s) => s[0] === 'nameLand')), '始めた 人には 待つ 窓');
  // えらばれた 人が 切れた
  putLandName(world, 'river', '川', 'ソラ');
  H.landText = 'x';
  H.onMsg = function (m) { if (m.t === 'script' && !m.spectator && m.steps.some((s) => s[0] === 'nameLand')) { this.queue.push(() => world.disconnect(this.s, this.conn)); return; } Bot.prototype.onMsg.call(this, m); };
  run(world, [A, H], [['nameLand', 'cave']]);
  await play(A, { bots: [H], max: 400 });
  assert.ok(A.msgs.some((m) => m.t === 'landClose') && said(A, '通信が、途切れた'));
  assert.deepEqual([world.data.names.cave.n, world.data.names.cave.by], ['ソラの村', 'ソラ']);
});

test('えらばれた 人が、「だれが 付ける？」の 間に もう いなく なって いた: 止まらず、始めた 人が かわりに', async () => {
  for (const how of ['quit', 'gone']) {
    const world = fixedWorld(15107, { offline: false, checkPassword: () => true }), A = await join(world, 'ソラ'), H = await join(world, 'ハナ'), tick = () => new Promise((r) => setImmediate(r));
    await party(world, A, H); putLandName(world, 'beach', 'ア', 'ソラ'); A.landText = 'ソラの村';
    const r = run(world, [A, H], [['nameLand', 'camp'], ['say', null, '次']]); await tick();
    if (how === 'quit') world.handle(H.s, { t: 'quit' }, H.conn);
    else { world.disconnect(H.s, H.conn); for (let k = 0; k < 3700 && world.sessions.has(H.s.id); k++) world.tick(50); }
    assert.ok(world.runs.has(r.id), how);
    await play(A, { max: 400 }); // ハナ（上）を えらぶ
    assert.ok(said(A, '通信が、途切れた') && said(A, '次'), how);
    assert.deepEqual([world.data.names.camp.n, world.data.names.camp.by, world.runs.size, !!A.s.busy], ['ソラの村', 'ソラ', 0, false], how);
  }
});

test('同時: 先に 決めた 人の 名前が のこり、あとの 人の 名前は またの名・かえるのは 1回だけ', async () => {
  const world = fixedWorld(15103), A = await join(world, 'ソラ'), H = await join(world, 'ハナ');
  A.landText = 'ソラの浜'; H.landText = 'ハナの浜';
  run(world, [A], [['nameLand', 'beach']]); run(world, [H], [['nameLand', 'beach']]);
  await play(A, { bots: [H] });
  const e = world.data.names.beach;
  assert.deepEqual([e.n, e.by, e.alt], ['ソラの浜', 'ソラ', { n: 'ハナの浜', by: 'ハナ' }]);
  assert.ok(said(H, '一足先に、ソラが名前を付けていた'));
  H.landText = 'みんなの浜';
  run(world, [H], [['nameLand', 'beach', { rename: true }]]);
  await play(H, { bots: [A] });
  assert.deepEqual([world.data.names.beach.n, world.data.names.beach.ch, world.data.names.beach.alt.n], ['みんなの浜', 1, 'ソラの浜']);
  const n = H.asked.length;
  run(world, [H], [['nameLand', 'beach', { rename: true }]]);
  await play(H, { bots: [A] });
  assert.ok(H.asked.length === n && said(H, '変えた後だ'));
});

test('引っこしの コード・スマホとの 合わせ・セーブの 読み直しで 名前も 行く（なければ 前と 同じ 形）', async () => {
  const world = fixedWorld(15104), A = await join(world, 'ソラ');
  const c = world.data.characters[A.char.id];
  assert.equal(exportCode(c, 5, landMsg(world).land), exportCode(c, 5));
  assert.equal(buildSyncOut(world).data.land, undefined);
  putLandName(world, 'beach', 'ソラの浜', 'ソラ'); putLandName(world, 'buddy', 'ポコ', 'ソラ');
  const p = parseCode(exportCode(c, 5, landMsg(world).land));
  assert.ok(p.ok && p.land.names.beach.n === 'ソラの浜' && p.land.buddy.n === 'ポコ');
  // 家族サーバー（別の 名前が もう ある）へ
  const srv = new GameWorld({ offline: false, rng: makeRng(1), rateLimit: false, now: () => world.now() + 1e6, checkPassword: () => true, data: { names: { beach: E('パパの浜', 'パパ', 1) } } });
  const out = [], conn = { send: (m) => out.push(m) }, s = srv.connect(conn);
  srv.handle(s, { t: 'hello', pw: 'x' }, conn);
  assert.equal(out.find((m) => m.t === 'welcome').land.names.beach.n, 'パパの浜');
  srv.handle(s, { t: 'syncIn', text: encodeSync(buildSyncOut(world).data) }, conn);
  assert.deepEqual([srv.data.names.beach.n, srv.data.names.beach.alt.n, srv.data.buddy.n], ['パパの浜', 'ソラの浜', 'ポコ']);
  assert.ok(out.find((m) => m.t === 'syncResult').changed);
  srv.handle(s, { t: 'importChar', code: exportCode(c, 9e15, { names: { river: E('川', 'ソラ') }, buddy: null }) }, conn);
  assert.equal(srv.data.names.river.n, '川');
  // 読み直し
  const again = new GameWorld({ offline: true, data: JSON.parse(JSON.stringify(srv.data)) });
  assert.deepEqual([again.data.names.beach.n, landName('beach')], ['パパの浜', 'パパの浜']);
  // 目標の 文は しるしの まま のこり、一覧では 名前が 入る
  srv.data.characters[c.id].objective = '{n:beach}へ行こう';
  assert.equal(srv.charList()[0].objective, 'パパの浜へ行こう');
  useLand(null);
});

test('名前の 番が 始めた 人で ない 時の 聞き直し: 始めた 人には 見て いる 画面の まま もう一度・二重の 返事では 進まない・番の 人は 名前の あと 見る 側に もどる', async () => {
  const world = fixedWorld(15106), A = await join(world, 'ソラ'), H = await join(world, 'ハナ'), tick = () => new Promise((r) => setImmediate(r));
  await party(world, A, H); putLandName(world, 'beach', 'ア', 'ソラ');
  const got = { A: [], H: [] }, send0 = world.send.bind(world); world.send = (to, m) => { if (m.t === 'script' && !m.skip) (to === A.s ? got.A : got.H).push(m); if (m.t !== 'script') send0(to, m); };
  run(world, [A, H], [['say', null, '一'], ['nameLand', 'camp'], ['say', null, '二'], ['sync']]); await tick();
  const ask = got.A.at(-1); assert.ok(ask.n === 1 && !ask.spectator && got.H.at(-1).spectator); // 文と「だれが 名前を 付ける？」
  A.send({ t: 'ack', runId: ask.runId, n: 1, choice: 0 }); await tick();
  const nm = got.H.at(-1); assert.ok(nm.n === 2 && !nm.spectator && got.A.at(-1).spectator && nm.steps.at(-1)[0] === 'nameLand');
  A.send({ t: 'ack', runId: ask.runId, n: 1, choice: 0 }); await tick(); assert.ok(!world.data.names.camp, '始めた 人の 二重の 返事で 名前が 決まらない');
  const k = got.A.length; A.send({ t: 'ack', runId: ask.runId, n: 1, choice: 0, again: true }); await tick();
  assert.deepEqual([got.A.length, got.A.at(-1).n, got.A.at(-1).spectator, got.A.at(-1).again, !!world.data.names.camp], [k + 1, 2, true, true, false]);
  H.send({ t: 'ack', runId: ask.runId, n: 2, choice: 'ハナの村' }); await tick();
  assert.equal(world.data.names.camp.n, 'ハナの村');
  const j = got.H.length; H.send({ t: 'ack', runId: ask.runId, n: 2, choice: '別の名', again: true }); await tick();
  assert.deepEqual([got.H.length, got.H.at(-1).n, got.H.at(-1).spectator, world.data.names.camp.n, world.runs.size], [j + 1, 3, true, 'ハナの村', 1]);
  A.send({ t: 'ack', runId: ask.runId, n: 3 }); await tick();
  assert.ok(!world.runs.size && !A.s.busy && !H.s.busy);
});

test('知らない かぎ（後の 章の 名前）: 読んで 保存しても・引っこしの コードでも・合わせでも 残る。画面と 数には 出ない。変な かぎは すてる', () => {
  const far = { zz_far1: E('大地の名前', 'ハナ', 7, { ch: 1, alt: { n: '前の名前', by: 'ソラ' } }), a9_new: E('先の丘', 'ソラ', 3) };
  const load = (data, offline = true) => new GameWorld({ offline, rng: makeRng(2), rateLimit: false, now: () => 5e6, checkPassword: () => true, data: JSON.parse(JSON.stringify(data)) });
  // 読む → 保存 → 読む
  const w = load({ names: { beach: E('ソラの浜', 'ソラ'), ...far } }), saved = JSON.parse(JSON.stringify(w.data));
  assert.deepEqual(saved.names, { beach: E('ソラの浜', 'ソラ'), ...far });
  putLandName(w, 'river', '川', 'ソラ');
  assert.deepEqual([load(w.data).data.names.zz_far1, load(w.data).data.names.a9_new, load(w.data).data.names.river.n], [far.zz_far1, far.a9_new, '川']);
  assert.deepEqual([...namedBy(landOf(w))], [['ソラ', 2]], '数えるのは 知っている 場所だけ');
  assert.ok(!PLACE_KEYS.includes('zz_far1') && !LAND.zz_far1);
  // 知らない 名前だけの セーブ
  assert.deepEqual(load({ names: far }).data.names, far);
  // 引っこしの コード・家族サーバーとの 合わせ（同じ 決まり。まけた 名前は またの名）
  const join2 = (srv) => { const out = [], conn = { send: (m) => out.push(m) }, s = srv.connect(conn); srv.handle(s, { t: 'hello', pw: 'x' }, conn); return { out, conn, s }; };
  const hero = fixedWorld(15105), srv = load({ names: { a9_new: E('遅い丘', 'パパ', 9) } }, false), J = join2(srv);
  return join(hero, 'ソラ').then((A) => {
    const c = hero.data.characters[A.char.id];
    srv.handle(J.s, { t: 'importChar', code: exportCode(c, 5, landMsg(w).land) }, J.conn);
    assert.ok(J.out.find((m) => m.t === 'importResult').ok);
    assert.deepEqual([srv.data.names.zz_far1, srv.data.names.a9_new], [far.zz_far1, { ...far.a9_new, alt: { n: '遅い丘', by: 'パパ' } }]);
    hero.data.names = { zz_far2: E('もっと先', 'ハナ', 2) };
    srv.handle(J.s, { t: 'syncIn', text: encodeSync(buildSyncOut(hero).data) }, J.conn);
    assert.deepEqual([srv.data.names.zz_far2.n, srv.data.names.zz_far1.n], ['もっと先', '大地の名前']);
    // 何回 合わせても・どちらの 順でも 同じ
    const a = cleanLand({ names: far }), b = cleanLand({ names: { a9_new: E('遅い丘', 'パパ', 9), k: E('か', 'パパ') } }), m = mergeLand(a, b);
    assert.deepEqual(mergeLand(b, a), m); assert.equal(JSON.stringify(mergeLand(m, b)), JSON.stringify(m)); assert.equal(JSON.stringify(cleanLand(m)), JSON.stringify(m));
    // 変な かぎ・こわれた 中身
    const bad = JSON.parse('{"names":{"__proto__":{"n":"x","by":"y"},"constructor":{"n":"x","by":"y"},"buddy":{"n":"x"},"A_b":{"n":"x"},"a-b":{"n":"x"},"":{"n":"x"},"aaaaaaaaaaaaaaaaaaaaaaaaa":{"n":"x"},"ok_1":{"n":"","by":"y"},"ok_2":5,"ok_3":[1],"ok_4":{"n":"よい","by":"ソラ","t":1,"zzz":"x"}}}'), g = cleanLand(bad);
    assert.deepEqual([Object.keys(g.names), g.names.ok_4], [['ok_4'], E('よい', 'ソラ')]); assert.equal(Object.getPrototypeOf(g.names), Object.prototype); assert.equal({}.n, undefined);
    assert.deepEqual(Object.keys(mergeLand(cleanLand(bad), { names: { ok_4: E('よい', 'ソラ') } }).names), ['ok_4'], '合わせる 時も');
    assert.deepEqual([cleanLand({ names: [E('x', 'y')] }), cleanLand({ names: 'abc' }), cleanLand(null)], [null, null, null]);
    useLand(null);
  });
});

test('名前の 数の 上限: 知っている 名前を 先に、次に 自分の 所の 名前を 残す', () => {
  const many = (h, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${h}${String(i).padStart(3, '0')}`, E(`${h}${i}`, 'ソラ')])), known = Object.keys(LAND).filter((k) => k !== 'buddy');
  const c = cleanLand({ names: { ...many('a', 500), ...Object.fromEntries(known.map((k) => [k, E('名', 'ソラ')])) } });
  assert.equal(Object.keys(c.names).length, NAMES_CAP); assert.ok(known.every((k) => c.names[k]));
  const m = mergeLand({ names: many('z', 100) }, { names: { ...many('a', 100), beach: E('浜', 'ハナ') } });
  assert.equal(Object.keys(m.names).length, NAMES_CAP); assert.ok(m.names.beach && Object.keys(many('z', 100)).every((k) => m.names[k]), 'とどいた 名前で、自分の 所の 名前が おし出されない');
});

test('地図の 名前: 近い 所は 上下に ずれて 重ならない・はしから はみ出さない', () => {
  const taken = [], H = 250, size = 12;
  for (const [x, y] of [[80, 90], [84, 92], [82, 95], [81, 90]]) {
    const w = 96, [px, py] = placeLabel(taken, x, y, w, size, H), r = [px, py - size, w, size + 2];
    assert.ok(!taken.some((q) => r[0] < q[0] + q[2] && r[0] + r[2] > q[0] && r[1] < q[1] + q[3] && r[1] + r[3] > q[1]), `${x},${y}`);
    assert.ok(py >= size && py <= H);
    taken.push(r);
  }
  assert.deepEqual(placeLabel([], 10, 40, 50, size, H), [10, 40]);
});
