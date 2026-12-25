// 第152回: 進める 人（リーダー）の 通信が 切れた 台本で、待って いる 家族を 放す（world/scripts.js の tickWaits・letGo・rejoin）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { runScript, WAIT_AWAY_MS, WAIT_HIDDEN_MS, WAIT_QUIET_MS } from '../public/js/shared/world/scripts.js';
import { itemCount } from '../public/js/shared/stats.js';
import { C13_KINGDOMS } from '../public/js/shared/maps/c13-flags.js';
import { C13D_ACT0, C13D_LINE, C13D_NEED } from '../public/js/shared/maps/c13d-flags.js';
import { C14A_LINE, C14A_GIFTS } from '../public/js/shared/maps/c14a-flags.js';
import { C14B, C14B_VERSES } from '../public/js/shared/maps/c14b-flags.js';
import { C14B_KEY, C14B_MAP, C14B_MARK, C14B_NOW, C14B_SAY } from '../public/js/shared/maps/c14b-names.js';
import { HOUSE_POS14B } from '../public/js/shared/maps/c14b-rows.js';
import { TOWN_POS14A } from '../public/js/shared/maps/c14a-rows.js';
import { MAPS, canStand } from '../public/js/shared/maps/index.js';
import { UPTO, addPlayer, fixedWorld, place } from './c9a-play.js';
import { joinParty } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';

const at = { map: 'overworld', x: 18, y: 94 };
const sec = (world, s) => tickN(world, s * 10, 100);
const toasts = (b) => b.msgs.filter((m) => m.t === 'toast').map((m) => m.text);
async function duo(seed = 1520) {
  const world = fixedWorld(seed, { offline: false });
  const A = await addPlayer(world, 'パパ', 'c2_clear'), B = await addPlayer(world, 'ユイ', 'c2_clear');
  joinParty(world, A.bot, B.bot);
  await together(world, A, B);
  return { world, A, B };
}
async function together(world, A, B, p = at) {
  await place(A.bot, p.map, p.x, p.y, 'up', { bots: [B.bot] });
  await place(B.bot, p.map, p.x + 1, p.y, 'up', { bots: [A.bot] });
  A.bot.queue = []; B.bot.queue = [];
}
const cut = (world, P) => { P.bot.queue = []; world.disconnect(P.bot.s, P.bot.conn); };
async function back(world, P) {
  const b = new Bot(world, P.bot.name);
  await b.login();
  b.send({ t: 'play', id: P.c.id });
  assert.ok(b.resumed, '同じ 人として もどる');
  b.s.repelUntil = 1e15;
  P.bot = b;
}
async function finish(world, ...ps) {
  for (let i = 0; i < 3000; i++) {
    for (const c of world.battles.values()) if (!c.battle.over && !c.battle.pendingEnd) { for (const e of c.battle.enemies) if (e.alive) c.battle.kill(e); c.battle.checkEnd(); }
    for (const p of ps) p.bot.flushQueue();
    await tickN(world, 1);
    if (!world.battles.size && !world.runs.size && ps.every((p) => !p.bot.s.busy && !p.bot.queue.length)) return;
  }
  assert.fail('終わらない（閉じこめ）');
}
// 1段 進める
const next = async (world, ...ps) => { for (const p of ps) p.bot.flushQueue(); await tickN(world, 2); };
const story = (id, fn) => { SCRIPTS[id] = fn; STORY_SCRIPTS.add(id); };
const free = (P) => !P.bot.s.busy && !P.bot.s.runId;
const canWalk = async (world, P) => {
  const s = P.bot.s, x = s.x;
  P.bot.send({ t: 'move', x: x + 0.2, y: s.y, dir: 'right', moving: true, seq: s.posSeq });
  await tickN(world, 1);
  return s.x > x;
};

// 見せる だけ → えらぶ → しるしと ごほうび
story('zz_show', (x) => (x.flag('zz_done') ? [] : [['say', null, 'はじめの 文'], ['actor', 'k', { sprite: 'c14a_owan', x: 18, y: 92 }], ['choice', 'どうする？', ['はい', 'いいえ'], [[], []]],
  ['item', 'herb', 1], ['flag', 'zz_done'], ['sync'], ['say', null, 'おわりの 文']]));
// ごほうび・しるしの あとに、まだ つづきが ある
story('zz_mid', (x) => (x.flag('zz_mid2') ? [] : [['actor', 'k', { sprite: 'c14a_owan', x: 18, y: 92 }], ['say', null, 'あげる'], ['item', 'herb', 1], ['flag', 'zz_mid1'], ['sync'],
  ['say', null, '2つめの 文'], ['choice', 'つぎは？', ['はい', 'いいえ'], [[], []]], ['item', 'herb', 1], ['flag', 'zz_mid2'], ['say', null, 'さいごの 文']]));

test('切れて 20びょう までは 待つ・25びょうで 放す。見せる だけの 場面は、もどったら 頭から いっしょに（ごほうびは 1回）', async () => {
  const { world, A, B } = await duo();
  const herbs = [itemCount(A.c, 'herb'), itemCount(B.c, 'herb')];
  assert.ok(runScript(world, A.bot.s, 'zz_show'));
  await tickN(world, 2);
  assert.ok(B.bot.s.busy === 'script' && !(await canWalk(world, B)));
  cut(world, A);
  await sec(world, 20);
  assert.equal(B.bot.s.busy, 'script', 'まだ 待つ');
  await sec(world, 5);
  assert.ok(free(B) && (await canWalk(world, B)), '自由に 歩ける');
  assert.ok(toasts(B.bot).some((t) => t.includes('パパの通信が切れました。\nもどるまで、自由に歩けます')));
  const e = B.bot.msgs.filter((m) => m.t === 'enter').pop();
  assert.ok(e.freed && !e.rescued && !e.resumed && !e.inScript, '画面は 今の ようすに');
  // いない 間に 始めようと しても、また 待たされない
  assert.equal(runScript(world, B.bot.s, 'zz_show'), false);
  assert.ok(free(B));
  await back(world, A);
  assert.ok(free(A) && !world.runs.size && !A.c.flags.zz_done);
  assert.ok(toasts(A.bot).some((t) => t.includes('話が、途中で止まっています')));
  const n = B.bot.msgs.length;
  assert.ok(runScript(world, A.bot.s, 'zz_show'));
  await finish(world, A, B);
  assert.ok(A.c.flags.zz_done && B.bot.msgs.slice(n).some((m) => m.t === 'script' && JSON.stringify(m.steps).includes('はじめの 文')), '頭から いっしょに 見る');
  assert.deepEqual([itemCount(A.c, 'herb'), itemCount(B.c, 'herb')], herbs.map((h) => h + 1));
});

test('ごほうび・しるしの あとで 切れた: 放しても 台本は 止めた まま。もどった 人は つづきから（二重に もらわない・同じ 場面を 二重に 始めない）', async () => {
  const { world, A, B } = await duo(1521);
  const herbs = [itemCount(A.c, 'herb'), itemCount(B.c, 'herb')];
  runScript(world, A.bot.s, 'zz_mid');
  await tickN(world, 2);
  await next(world, A, B);
  assert.ok(A.c.flags.zz_mid1 && !A.c.flags.zz_mid2);
  cut(world, A);
  await sec(world, 25);
  assert.ok(free(B) && world.runs.size === 1 && (await canWalk(world, B)));
  assert.equal(runScript(world, B.bot.s, 'zz_mid'), false, '止まって いる 場面は 二重に 始まらない');
  await back(world, A);
  assert.ok(A.bot.s.busy === 'script' && B.bot.s.busy === 'script', 'また いっしょに');
  for (const P of [A, B]) {
    const s = P.bot.msgs.filter((m) => m.t === 'script');
    assert.ok(s.some((m) => m.skip && m.spectator && m.steps.some((q) => q[0] === 'actor')), '役者を ならべ直す');
    assert.ok(JSON.stringify(s.pop().steps).includes('2つめの 文'));
  }
  await finish(world, A, B);
  assert.ok(A.c.flags.zz_mid2 && !B.c.flags.zz_mid2, 'しるしは リーダーの 物だけ');
  assert.deepEqual([itemCount(A.c, 'herb'), itemCount(B.c, 'herb')], herbs.map((h) => h + 2));
});

// さいごの 段の 中で うつる 場面
story('zz_tp', (x) => (x.flag('zz_tp1') ? [] : [['flag', 'zz_tp0'], ['say', null, 'うつる 前'], ['teleport', 'overworld', at.x + 0.5, at.y - 1.5, 'up'], ['say', null, 'うつった あと'], ['sync'], ['flag', 'zz_tp1']]));
test('もどった 人は、番号が 同じ 段を もう一度 読んで、次へ 進める（切れる 前の 返事が 後から とどいても、1つしか 進まない）', async () => {
  const { world, A, B } = await duo(1522), herbs = itemCount(A.c, 'herb');
  runScript(world, A.bot.s, 'zz_mid');
  await tickN(world, 2);
  await next(world, A, B);
  const of = (P) => P.bot.msgs.filter((m) => m.t === 'script' && !m.skip).at(-1), was = of(A);
  cut(world, A);
  await sec(world, 25);
  await back(world, A);
  const now = of(A);
  assert.ok(was.n === 2 && now.n === 2 && now.runId === was.runId && now !== was, '同じ 番号の 段を もう一度');
  assert.ok(of(B).n === 2 && B.bot.s.runId === now.runId, 'いっしょに 見て いる 人にも');
  A.bot.queue = [];
  const ack = { t: 'ack', runId: now.runId, n: 2, choice: 0 };
  A.bot.send(ack); await tickN(world, 2);
  assert.ok(of(A).n === 3 && of(B).n === 3 && A.c.flags.zz_mid2, '次へ 進む');
  A.bot.send(ack); await tickN(world, 2); // 同じ 返事が もう 1回
  assert.ok(world.runs.size === 1 && of(A).n === 3, 'さいごの 文は 読む まで のこる');
  await finish(world, A, B);
  assert.equal(itemCount(A.c, 'herb'), herbs + 2);
});

test('うつる 段の とちゅうで 切れた: もどった 人も、歩いて いた 人も、もとの ならびに。そのあと 2人とも 歩ける（いちの 番号が 古く ならない）', async () => {
  for (const hidden of [false, true]) {
    const { world, A, B } = await duo(1527);
    runScript(world, A.bot.s, 'zz_tp');
    await tickN(world, 2);
    if (hidden) A.bot.send({ t: 'vis', hidden: true }); else cut(world, A);
    B.bot.flushQueue();
    await sec(world, hidden ? 62 : 25);
    assert.ok(free(B) && (await canWalk(world, B)));
    const spot = [B.bot.s.x - 0.2, B.bot.s.y];
    if (hidden) A.bot.send({ t: 'vis', hidden: false }); else await back(world, A);
    if (!hidden) assert.ok(Math.hypot(B.bot.s.x - spot[0], B.bot.s.y - spot[1]) < 0.01, 'もとの 所');
    await finish(world, A, B);
    assert.ok(A.c.flags.zz_tp1);
    for (const P of [A, B]) {
      assert.equal(P.bot.seq, P.bot.s.posSeq, '画面の 番号');
      assert.ok(await canWalk(world, P));
    }
  }
});

test('放した 間に 遠くへ 行った・ほかの 事を して いる 人は、つれもどさない', async () => {
  const { world, A, B } = await duo(1522);
  runScript(world, A.bot.s, 'zz_mid');
  await tickN(world, 2); await next(world, A, B);
  cut(world, A);
  await sec(world, 25);
  world.placeSession(B.bot.s, 'village_house1' in MAPS ? 'village_house1' : Object.keys(MAPS).find((k) => k !== 'overworld'), 3.5, 3.5, 'up', true);
  await back(world, A);
  assert.ok(A.bot.s.busy === 'script' && free(B));
  await finish(world, A, B);
  assert.ok(A.c.flags.zz_mid2);
});

test('つながって いる 人は、どんなに ゆっくりでも 待つ・ひとりの 時は 今までどおり（切れても 台本は のこる）', async () => {
  const { world, A, B } = await duo(1523);
  A.bot.conn.quietMs = () => 9000; // 10びょうごとの 知らせは とどいて いる
  runScript(world, A.bot.s, 'zz_show');
  await tickN(world, 2);
  await sec(world, 600);
  assert.ok(A.bot.s.busy === 'script' && B.bot.s.busy === 'script' && !toasts(B.bot).some((t) => t.includes('自由に')), '10分でも 待つ');
  await finish(world, A, B);
  B.bot.send({ t: 'party', action: 'leave' });
  A.c.flags.zz_done = false;
  runScript(world, A.bot.s, 'zz_show');
  await tickN(world, 2);
  cut(world, A);
  await sec(world, 60);
  assert.equal(world.runs.size, 1);
  await back(world, A);
  assert.equal(A.bot.s.busy, 'script', 'つづきから');
  await finish(world, A);
  assert.ok(A.c.flags.zz_done);
});

test('スマホが ねむった（切れた 知らせが ない）: 25びょうほどで つなぎを 閉じて 放す。1回だけ 静かな 時は 閉じない', async () => {
  const { world, A, B } = await duo(1524);
  let quiet = 0, dropped = 0;
  A.bot.conn.quietMs = () => quiet;
  A.bot.conn.drop = () => { dropped++; world.disconnect(A.bot.s, A.bot.conn); };
  runScript(world, A.bot.s, 'zz_show');
  await tickN(world, 2);
  quiet = 20000; await sec(world, 8); quiet = 0; await sec(world, 1); // うすく つながって いる（20びょうごとの へんじ）
  for (let i = 0; i < 5; i++) { quiet = 20000; await sec(world, 8); quiet = 0; await sec(world, 1); }
  assert.ok(!dropped && B.bot.s.busy === 'script');
  quiet = 13000; await sec(world, (WAIT_QUIET_MS - 12000) / 1000 + 1);
  assert.ok(dropped === 1 && A.bot.s.away && free(B));
  await back(world, A);
  assert.ok(free(A));
});

test('つながった まま 画面だけ 閉じた: 30秒で 放す。もどった 人は 頭から・つづきから', async () => {
  for (const id of ['zz_show', 'zz_mid']) {
    const { world, A, B } = await duo(1525);
    const h = itemCount(A.c, 'herb');
    runScript(world, A.bot.s, id);
    await tickN(world, 2);
    if (id === 'zz_mid') await next(world, A, B);
    A.bot.send({ t: 'vis', hidden: true });
    await sec(world, WAIT_HIDDEN_MS / 1000 - 5);
    assert.equal(B.bot.s.busy, 'script');
    // ちょっと 見て もどった 時は、数えなおす
    A.bot.send({ t: 'vis', hidden: false }); await sec(world, 1); A.bot.send({ t: 'vis', hidden: true });
    await sec(world, WAIT_HIDDEN_MS / 1000 - 5);
    assert.equal(B.bot.s.busy, 'script');
    await sec(world, 7);
    assert.ok(free(B) && toasts(B.bot).some((t) => t.includes('画面が閉じています')));
    assert.equal(runScript(world, B.bot.s, id), false, '閉じた ままの 人を 待つ 場面を、もう 一度 始めない');
    A.bot.send({ t: 'vis', hidden: false });
    assert.equal(B.bot.s.busy, id === 'zz_mid' ? 'script' : null, 'つづきは すぐ また いっしょに');
    if (id === 'zz_show') { assert.ok(free(A)); A.bot.queue = []; assert.ok(runScript(world, A.bot.s, id)); }
    await finish(world, A, B);
    assert.equal(itemCount(A.c, 'herb'), h + (id === 'zz_mid' ? 2 : 1));
  }
});

test('3分 もどらない: 今までどおり 抜ける。のこった 人は 動ける', async () => {
  for (const id of ['zz_show', 'zz_mid']) {
    const { world, A, B } = await duo(1526);
    runScript(world, A.bot.s, id);
    await tickN(world, 2);
    if (id === 'zz_mid') await next(world, A, B);
    cut(world, A);
    await sec(world, 200);
    assert.ok(!world.runs.size && free(B) && !world.sessions.has(A.bot.s.id) && (await canWalk(world, B)), id);
  }
});

// 本物の 長い 場面（第4部 第3章 第2幕）: どの 段で 切れても、25びょうで 放され、もどれば さいごまで。しるしと 品は 切れない 時と 同じ
test('本物の 場面: 荷車・ボスから 約束・今まで … どの 段で 切れても 閉じこめ・二重が ない', async () => {
  const CH2 = [...C13_KINGDOMS.map((k) => k.start), ...C13D_NEED, ...C13D_LINE, ...C14A_LINE, ...C14A_GIFTS];
  const upto = { cart: [C14B.start, C14B.fair, ...C14B_VERSES, C14B.song] };
  upto.giant = [...upto.cart, C14B.empty, C14B.goose, C14B_MARK.dusk, ...C14B_KEY.flatMap((k) => [k.has, k.on])];
  const play1 = async (kind, n) => {
    const world = fixedWorld(1530, { offline: false });
    const P = [];
    for (const name of ['パパ', 'ユイ']) P.push(await addPlayer(world, name, C13D_ACT0, [...CH2, ...(name === 'パパ' ? upto[kind] : [])]));
    const [A, B] = P;
    joinParty(world, A.bot, B.bot);
    const H = HOUSE_POS14B[1];
    await together(world, A, B, kind === 'cart' ? { map: C14B_MAP.town, x: TOWN_POS14A.child.x, y: TOWN_POS14A.child.y + 1 } : { map: C14B_MAP.house2, x: H.boss.x, y: H.scene.y + 1 });
    if (kind === 'giant') assert.ok(runScript(world, A.bot.s, 'c14b_giant_event')); else A.bot.send({ t: 'interact', kind: 'npc', id: 'c14b_owan' });
    let k = 0;
    for (let i = 0; i < 4000 && world.runs.size; i++) {
      for (const c of world.battles.values()) if (!c.battle.over && !c.battle.pendingEnd) { for (const e of c.battle.enemies) if (e.alive) c.battle.kill(e); c.battle.checkEnd(); }
      const run = [...world.runs.values()][0];
      if (run?.waiting && A.bot.queue.length && !A.bot.inBattle && ++k === n) {
        cut(world, A);
        B.bot.flushQueue(); // 戦いの けっかは 自分で とじる
        await sec(world, 25);
        assert.ok(free(B), `${kind} ${n}: 放された`);
        assert.ok(canStand(MAPS[B.bot.s.map], B.bot.s.x, B.bot.s.y, world.hasFlagFn(B.bot.s)), `${kind} ${n}: 立てる 所`);
        await back(world, A);
        if (free(A)) { // 頭から
          if (kind === 'giant') runScript(world, A.bot.s, 'c14b_giant_event'); else A.bot.send({ t: 'interact', kind: 'npc', id: 'c14b_owan' });
        }
      }
      for (const p of P) p.bot.flushQueue();
      await tickN(world, 1);
    }
    await finish(world, A, B);
    const inv = (c) => JSON.stringify([c.inventory, c.keyItems, c.gold, c.quests?.[C14B_SAY]]);
    return { k, end: JSON.stringify([Object.keys(A.c.flags).filter((f) => A.c.flags[f]).sort(), inv(A.c), inv(B.c), A.c.objective, A.bot.s.map, B.bot.s.map]) };
  };
  for (const kind of ['cart', 'giant']) {
    const base = await play1(kind, 0);
    assert.ok(base.k >= 3 && base.end.includes(kind === 'cart' ? C14B.empty : C14B.act2), `${kind} ${base.k}`);
    for (let n = 1; n <= base.k; n++) {
      const a = JSON.parse((await play1(kind, n)).end), b = JSON.parse(base.end);
      assert.deepEqual([a[0].filter((f) => !b[0].includes(f)), b[0].filter((f) => !a[0].includes(f)), ...a.slice(1)], [[], [], ...b.slice(1)], `${kind} ${n}/${base.k}`);
    }
  }
  void C14B_NOW;
});
