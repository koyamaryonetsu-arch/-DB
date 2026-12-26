// リーダーが ルーラ・羽・リレミト・糸を 使った 時の「一緒に行く？」（shared/world/warp-ask.js・client/warp-ask.js）※ ネタバレ注意（地図の 名前）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, canStand } from '../public/js/shared/maps/index.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { FLUTE_ID } from '../public/js/shared/data/sky.js';
import { canCall, landingOk, placeName } from '../public/js/shared/world/travel.js';
import { canLeaveAlone, canWalkOut } from '../public/js/shared/world/warp-ask.js';
import { sameDungeon } from '../public/js/shared/world/escape.js';
import { addItem, itemCount, removeItem } from '../public/js/shared/stats.js';
import { warpAsk, warpAskEnd, OPEN_MS } from '../public/js/client/warp-ask.js';
import { addPlayer, fixedWorld } from './c9a-play.js';
import { joinParty } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';

const LAST = STORY_STEPS[STORY_STEPS.length - 1];
const HOW = {
  リレミト: { action: 'cast', id: 'riremito', ref: 'self' }, 糸: { action: 'useItem', id: 'guide_thread' },
  ルーラ: { action: 'cast', id: 'rura', place: 'town' }, 羽: { action: 'useItem', id: 'return_wing', place: 'town' },
};
function use(P, how, extra = {}) {
  P.c.mp = 90; P.bot.s.invuln = 0;
  for (const id of ['guide_thread', 'return_wing']) if (!itemCount(P.c, id)) addItem(P.c, id, 1);
  P.bot.send({ t: 'menu', ...HOW[how], ...extra });
  const r = P.bot.msgs.filter((m) => m.t === 'menuRes').pop();
  assert.ok(r.ok, `${how} ${r.text}`);
}
const asks = (P) => P.bot.msgs.filter((m) => m.t === 'warpAsk');
const last = (P) => asks(P).pop();
const ended = (P, id) => P.bot.msgs.some((m) => m.t === 'warpAskEnd' && m.id === id);
const say = (P, yes, id = last(P).id) => P.bot.send({ t: 'warpAns', id, yes });
const at = (world, P, map, x, y) => world.placeSession(P.bot.s, map, x, y, 'down', true);
const toast = (P, re) => P.bot.msgs.some((m) => m.t === 'toast' && re.test(m.text));
const FIELD = ['overworld', MAPS.overworld ? 60.5 : 0, 60.5];
async function family(seed, names = ['ソラ', 'ハナ', 'パパ'], old = []) {
  const world = fixedWorld(seed, { offline: false }), P = [];
  for (const n of names) {
    const p = await addPlayer(world, n, LAST, [], 'mage');
    p.c.visited = { ...p.c.visited, town: true, village: true, c9b_village: true };
    p.bot.conn.warpAsk = !old.includes(n); // 新しい 画面（hello の warpAsk: 1）
    P.push(p);
  }
  for (const p of P.slice(1)) joinParty(world, P[0].bot, p.bot);
  for (const p of P) { at(world, p, 'c9b_hall', 15.5, 21.5); p.bot.s.follow = p !== P[0]; p.bot.msgs.length = 0; }
  return { world, P };
}
const beside = (world, a, b, what) => {
  assert.equal(b.bot.s.map, a.bot.s.map, what);
  assert.ok(Math.hypot(a.bot.s.x - b.bot.s.x, a.bot.s.y - b.bot.s.y) < 3, `${what} そば`);
  assert.ok(canStand(MAPS[b.bot.s.map], b.bot.s.x, b.bot.s.y, world.hasFlagFn(b.bot.s)), `${what} 立てる`);
};

test('4つとも: リーダーは すぐ 飛ぶ・「ついていく」だった 人にも 聞く・ついていくと そばへ・残ると その場で 動きが 切れる', async () => {
  for (const [how, map, text] of [['リレミト', 'c9b_under', /^ソラが.+の外へ出た。\n一緒に出る？$/], ['糸', 'c9b_under', /の外へ出た/], ['羽', 'overworld', /^ソラがルミナの町へ飛んだ。\n一緒に行く？$/]]) {
    const { world, P: [a, b, d] } = await family(41);
    use(a, how);
    assert.equal(a.bot.s.map, map, how);
    for (const p of [b, d]) { assert.equal(p.bot.s.map, 'c9b_hall', `${how}: 待って いる`); assert.equal(asks(p).length, 1); assert.match(last(p).text, text); }
    say(b, true); say(d, false);
    beside(world, a, b, how);
    assert.ok(b.bot.s.follow);
    assert.equal(d.bot.s.map, 'c9b_hall'); assert.equal(d.bot.s.follow, false);
    assert.ok(toast(a, /ハナが追いついた/) && toast(a, /パパは残った/));
    assert.equal(world.warpAsks.size, 0);
    say(b, false, last(b).id); assert.ok(b.bot.s.follow, '答えは 1回だけ');
    if (map === 'overworld') continue;
    // つづけて ルーラ: 大地の下の リーダーから、はなれた 所（洞窟に 残った 人）にも
    use(a, 'ルーラ');
    assert.equal(asks(b).length, 2); assert.equal(asks(d).length, 2); assert.match(last(d).text, /ルミナの町へ飛んだ/);
    say(d, true); beside(world, a, d, 'ルーラ');
  }
});

test('リレミトと 糸は 同じ 洞窟の 人だけ・使ったのが リーダーで ない 時は 今まで どおり その人だけ', async () => {
  const { world, P: [a, b, d] } = await family(42);
  at(world, b, 'overworld', a.c.spawn?.x || 60.5, a.c.spawn?.y || 60.5);
  use(a, 'リレミト');
  assert.equal(asks(b).length, 0); assert.equal(asks(d).length, 1);
  assert.ok(sameDungeon('mine1', 'mine3') && !sameDungeon('mine1', 'c9b_hall') && !sameDungeon('c9b_under', 'c9b_hall'));
  say(d, true);
  for (const p of [a, b, d]) p.bot.msgs.length = 0;
  const pos = [a.bot.s.map, a.bot.s.x];
  use(d, 'ルーラ');
  assert.equal(d.bot.s.map, 'overworld');
  assert.deepEqual([a.bot.s.map, a.bot.s.x], pos); assert.equal(asks(a).length + asks(b).length, 0);
});

test('前の 版の 画面の 人は 聞かずに いっしょに 動く（「ついていく」の 人だけ）・新しい 画面の 人には 聞く', async () => {
  const { world, P: [a, b, d] } = await family(43, undefined, ['ハナ']);
  use(a, '羽');
  beside(world, a, b, '前の 画面'); assert.equal(asks(b).length, 0);
  assert.equal(d.bot.s.map, 'c9b_hall'); assert.equal(asks(d).length, 1);
});

test('もう 一度 飛んだ・洞窟へ 入った・戦い・場面・行けない 所: リーダーの 今 いる 所へ。手が ふさがって いる 間は 待つ', async () => {
  const { world, P: [a, b, d] } = await family(44);
  use(a, '羽'); const first = last(b).id;
  use(a, 'ルーラ', { place: 'c9b_village' });
  assert.ok(last(b).text.includes(placeName('c9b_village'))); assert.notEqual(last(b).id, first);
  say(b, true, first); assert.equal(b.bot.s.map, 'c9b_hall', '前の 窓の 答えは もう 使わない');
  at(world, a, 'mine1', ...(() => { const w = MAPS.mine1.warps[0]; for (let r = 1; r < 6; r++) for (const [x, y] of [[w.x, w.y - r], [w.x, w.y + r], [w.x + r, w.y]]) if (canStand(MAPS.mine1, x + 0.5, y + 0.5, world.hasFlagFn(a.bot.s))) return [x + 0.5, y + 0.5]; })());
  a.bot.s.busy = 'script';
  say(b, true); assert.equal(b.bot.s.map, 'c9b_hall'); assert.ok(toast(b, /ソラの手があいたら/));
  await tickN(world, 20); assert.equal(b.bot.s.map, 'c9b_hall');
  a.bot.s.busy = 'battle'; await tickN(world, 20); assert.equal(b.bot.s.map, 'c9b_hall');
  // 待って いる 間に もう 一度 飛んでも、聞き直さない
  const n = asks(b).length; a.bot.s.busy = null; use(a, '羽'); assert.equal(asks(b).length, n);
  await tickN(world, 20); beside(world, a, b, '手が あいた');
  // 行けない 所（千年前・みんなで 動く 決まりの 所）に いる 間も 待つ。3分で あきらめる
  const no = Object.values(MAPS).find((m) => m.past && m.kind === 'dungeon');
  Object.assign(a.bot.s, { map: no.id, x: 3.5, y: 3.5 });
  say(d, true); await tickN(world, 20); assert.equal(d.bot.s.map, 'c9b_hall', no.id);
  await tickN(world, 3700); assert.equal(d.bot.s.map, 'c9b_hall'); assert.ok(toast(d, /行けなかったので、その場に残った/)); assert.equal(world.warpAsks.size, 0);
});

test('空: 飛んで いる リーダーへは いっしょに 乗る・乗って いる 家族は 今まで どおり いっしょに 飛ぶ', async () => {
  const { world, P: [a, b] } = await family(45, ['ソラ', 'ハナ']);
  a.c.keyItems.push(FLUTE_ID);
  use(a, '羽');
  const m = MAPS.overworld, s = a.bot.s;
  let up = false;
  for (let y = 60; y < m.h - 4 && !up; y++) for (let x = 40; x < m.w - 4 && !up; x++) if (landingOk(world, s, m, x + 0.5, y + 0.5)) { world.placeSession(s, 'overworld', x + 0.5, y + 0.5, 'down', true); if (canCall(world, s).ok) { const id = last(b).id; a.bot.send({ t: 'fly', action: 'call' }); up = s.flying; await tickN(world, 10); assert.ok(ended(b, id), '「一緒に乗る？」に かわった'); } }
  assert.ok(up);
  const f = b.bot.msgs.filter((q) => q.t === 'flyAsk').pop();
  b.bot.send({ t: 'fly', action: 'ride', id: f.id, yes: true }); assert.ok(b.bot.s.flying);
  const n = asks(b).length;
  use(a, 'ルーラ'); assert.equal(asks(b).length, n); beside(world, a, b, '空から');
  // 答える 前に リーダーが 飛び立って いた
  use(a, 'ルーラ', { place: 'c9b_village' });
  Object.assign(s, { map: 'overworld', x: 60.5, y: 60.5, flying: true }); world.flyAsks.clear();
  say(b, true); assert.ok(b.bot.s.flying && b.bot.s.map === 'overworld');
});

test('切れる・もどる・リーダーが 切れる・ぬける・交代: 間に 合えば 出る・合わなく なれば 消える', async () => {
  const { world, P: [a, b, d] } = await family(46);
  b.bot.s.busy = 'battle';
  use(a, '羽');
  world.disconnect(b.bot.s, b.bot.conn); await tickN(world, 20);
  assert.ok(world.warpAsks.has(b.bot.s.id));
  const id0 = last(b).id, bot2 = new Bot(world, 'ハナ');
  await bot2.login(); bot2.conn.warpAsk = true;
  b.bot.s.busy = null;
  bot2.send({ t: 'play', id: b.c.id }); await bot2.settle();
  assert.ok(bot2.resumed); b.bot = bot2;
  assert.equal(last(b).id, id0, 'つなぎ直して もう 一度');
  say(b, true); beside(world, a, b, 'もどって');
  // リーダー交代で 消える
  const id = last(d).id; a.bot.send({ t: 'party', action: 'leader', sid: b.bot.s.id }); await tickN(world, 10); assert.ok(ended(d, id)); assert.equal(world.warpAsks.size, 0);
  say(d, true, id); assert.equal(d.bot.s.map, 'c9b_hall');
  // リーダーの 通信が 切れたら 消える
  const { world: w2, P: [x, y, z] } = await family(47);
  use(x, '羽'); const i2 = last(y).id; w2.goAway(x.bot.s); await tickN(w2, 10); assert.ok(ended(y, i2)); assert.equal(w2.warpAsks.size, 0);
  // ぬける・1人が ぬける
  const { world: w3, P: [p, q, r] } = await family(48);
  use(p, '羽'); q.bot.send({ t: 'party', action: 'leave' }); await tickN(w3, 10); assert.ok(ended(q, last(q).id)); assert.ok(w3.warpAsks.has(r.bot.s.id));
  p.bot.send({ t: 'party', action: 'leave' }); await tickN(w3, 10); assert.equal(w3.warpAsks.size, 0);
  // 答えない まま: 10分で わすれる・セーブには のこらない
  const { world: w4, P: [e, g] } = await family(49, ['ソラ', 'ハナ']);
  use(e, '羽'); assert.ok(!JSON.stringify(w4.data).includes('warpAsk')); await tickN(w4, 620, 1000); assert.equal(g.bot.s.map, 'c9b_hall'); assert.equal(w4.warpAsks.size, 0);
});

test('待って いる 間に リーダーが 代わった・ぬけた・切れた: だまって 消さずに 知らせて、その場に 残る', async () => {
  for (const [how, act, re, home] of [
    ['代わった', (w, a, b, d) => a.bot.send({ t: 'party', action: 'leader', sid: d.bot.s.id }), /^リーダーが代わったので、その場に残った。$/],
    ['ぬけた', (w, a) => a.bot.send({ t: 'party', action: 'leave' }), /^リーダーがぬけたので、その場に残った。$/],
    ['自分が ぬけた', (w, a, b) => b.bot.send({ t: 'party', action: 'leave' }), /^パーティーからはなれたので、ついていくのを取りやめた。$/, 'home'],
    ['切れた', (w, a) => w.goAway(a.bot.s), /^リーダーがいなくなったので、その場に残った。$/],
    ['2人で リーダーが ぬけた', (w, a, b, d) => { d.bot.send({ t: 'party', action: 'leave' }); a.bot.send({ t: 'party', action: 'leave' }); }, /^リーダーがぬけたので、ついていくのを取りやめた。$/, 'home'],
  ]) {
    const { world, P: [a, b, d] } = await family(52);
    use(a, '羽'); a.bot.s.busy = 'battle';
    say(b, true); await tickN(world, 10);
    assert.ok(world.warpAsks.get(b.bot.s.id)?.go, `${how}: 待って いる`);
    act(world, a, b, d); await tickN(world, 20);
    assert.equal(b.bot.msgs.filter((m) => m.t === 'toast' && re.test(m.text)).length, 1, `${how}: 1回だけ 知らせる`);
    assert.ok(!world.warpAsks.has(b.bot.s.id)); if (!home) assert.equal(b.bot.s.map, 'c9b_hall', how); // 1人に なった 人は 自分の 冒険へ もどる（returnHome）
    assert.ok(!toast(d, /その場に残った/), `${how}: 答えて いない 人には 出さない`);
  }
});

// (sx, sy) から 数歩で 歩いて 行けるか（かべ・人・宝箱・出入り口を 通らない）
function walkable(map, sx, sy, tx, ty, has, steps = 4) {
  let q = [[sx, sy]];
  const seen = new Set([`${sx},${sy}`]);
  for (let n = 0; n < steps; n++) q = q.flatMap(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b])).filter(([x, y]) => !seen.has(`${x},${y}`) && canStand(map, x + 0.5, y + 0.5, has) && seen.add(`${x},${y}`));
  return seen.has(`${tx},${ty}`);
}
test('そばへ 置く 所: かべの 向こう・囲まれた マスに 置かない（リーダーが 立てる 所 すべて）', async () => {
  const { world, P: [a, b, d] } = await family(53);
  // 前は かべの 向こうに 置いて いた 所
  for (const [map, x, y, bad] of [['overworld', 63, 49, 51], ['toki_ruin_3f', 1, 7, 9]]) {
    for (const p of [a, b, d]) { at(world, p, 'overworld', 60.5, 60.5); p.bot.s.follow = true; }
    at(world, a, map, x + 0.5, y + 0.5);
    world.warpFollowers(a.bot.s, 'overworld', 60.5, 60.5, { map, x: x + 0.5, y: y + 0.5, dir: 'down' });
    for (const p of [b, d]) {
      beside(world, a, p, map);
      const [px, py] = [Math.floor(p.bot.s.x), Math.floor(p.bot.s.y)];
      assert.ok(!(px === x && py === bad), `${map} かべの 向こう`);
      assert.ok(walkable(MAPS[map], x, y, px, py, world.hasFlagFn(p.bot.s)), `${map} ${px},${py}`);
    }
  }
  for (const id of ['toki_ruin_3f', 'c11c_hall3', 'c11d_tower3', 'hoshimichi_2f', 'hoshimichi_2f_past', 'c9b_under', 'c10b_blue1']) {
    const map = MAPS[id];
    a.bot.s.map = id;
    const has = world.hasFlagFn(a.bot.s);
    let n = 0;
    for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
      if (!canStand(map, x + 0.5, y + 0.5, has)) continue;
      for (const i of [0, 1, 2, 3]) {
        const s = world.besideSpot({ map: id, x: x + 0.5, y: y + 0.5 }, i, a.bot.s, b.bot.s); n++;
        assert.ok(canStand(map, s.x, s.y, has) && walkable(map, x, y, Math.floor(s.x), Math.floor(s.y), has), `${id} ${x},${y} → ${s.x},${s.y}`);
      }
    }
    assert.ok(n > 50, id);
  }
});

test('物語: 千年前・みんなで 動く 所は 今まで どおり（聞かない）・残ると 出られない 人は 聞かずに いっしょに', async () => {
  const { world, P: [a, b] } = await family(50, ['ソラ', 'ハナ']);
  // 千年前の ダンジョン
  const past = Object.values(MAPS).find((m) => m.past && m.kind === 'dungeon' && !m.noEscape && !m.noSpells && canStand(m, m.warps?.[0]?.x + 0.5, m.warps?.[0]?.y - 0.5, () => true));
  for (const p of [a, b]) Object.assign(p.bot.s, { map: past.id, x: past.warps[0].x + 0.5, y: past.warps[0].y - 0.5 });
  use(a, '糸'); assert.equal(asks(b).length, 0); assert.ok(MAPS[a.bot.s.map].past); beside(world, a, b, '千年前');
  // リーダーは 今・ハナは 千年前: 聞かない・動かない
  Object.assign(a.bot.s, { map: 'c9b_hall', x: 15.5, y: 21.5 }); const m0 = b.bot.s.map; use(a, '羽'); assert.equal(asks(b).length, 0); assert.equal(b.bot.s.map, m0);
  // 出られない 人: 仕かけの 先（歩けない）・糸も 羽も 呪文も ない
  const deep = ['temple_b2', 'castle_8f', 'c11d_throne'].map((id) => MAPS[id]).find(Boolean);
  let spot = null; for (let y = 1; y < deep.h && !spot; y++) for (let x = 1; x < deep.w && !spot; x++) if (canStand(deep, x + 0.5, y + 0.5, () => true)) { Object.assign(b.bot.s, { map: deep.id, x: x + 0.5, y: y + 0.5 }); if (!canWalkOut(world, b.bot.s)) spot = [x + 0.5, y + 0.5]; }
  assert.ok(spot, deep.id);
  Object.assign(a.bot.s, { map: deep.id, x: spot[0], y: spot[1] });
  for (const id of ['guide_thread', 'return_wing']) removeItem(b.c, id, itemCount(b.c, id));
  b.c.mp = 0; b.bot.s.follow = true;
  assert.equal(canLeaveAlone(world, b.bot.s), false);
  use(a, '糸'); assert.equal(asks(b).length, 0); beside(world, a, b, '出られない 人');
  // 糸を 持って いれば 聞く
  for (const p of [a, b]) Object.assign(p.bot.s, { map: deep.id, x: spot[0], y: spot[1] });
  addItem(b.c, 'guide_thread', 1); use(a, '糸'); assert.equal(asks(b).length, 1); assert.equal(b.bot.s.map, deep.id);
  // 出られず「ついていく」で ない 人には 聞く（置いて いかれない）
  removeItem(b.c, 'guide_thread', 1); b.bot.s.follow = false; at(world, a, deep.id, ...spot); use(a, '糸'); assert.equal(asks(b).length, 2);
});

// ───── 画面 ─────
const cls = new Set();
globalThis.document = { body: { classList: { contains: (c) => cls.has(c) } } };
function rig(o = {}) {
  let t = 0; const boxes = [], sent = [], notes = [], plan = [];
  const game = { state: 'field', lastCharId: 'a', busy: false, menuOpen: false, battle: null, follow: true, script: { running: false }, input: { busy: false }, audio: { sfx() {} }, net: { send: (m) => sent.push(m) }, ...o };
  const wait = async (ms) => { t += ms; for (const p of plan.splice(0)) { if (t >= p[0]) p[1](); else plan.push(p); } await null; };
  const box = (input, text) => { let done; const p = new Promise((r) => { done = r; }); const b = { text, at: t, open: true, answer: (v) => { if (!b.open) return; b.open = false; game.input.busy = false; done(v); } }; game.input.busy = true; boxes.push(b); p.close = () => b.answer(false); p.shown = () => b.open; return p; };
  return { game, boxes, sent, notes, at: (ms, f) => plan.push([ms, f]), run: (m = { id: '1', text: 'A' }) => warpAsk(game, m, wait, box, (x) => notes.push(x), () => t), now: () => t };
}
test('窓: 話・場面・戦い・ほかの 窓の 間は 待つ・20秒で 残る・ついていくは そのまま', async () => {
  for (const [k, on, off] of [['busy', true, false], ['battle', {}, null], ['menuOpen', true, false], ['script', { running: true }, { running: false }], ['input', { busy: true }, { busy: false }], ['fdAsk', true, false]]) {
    const r = rig({ [k]: on }); r.at(300000, () => { assert.equal(r.boxes.length, 0, k); r.game[k] = off; }); r.at(302000, () => r.boxes[0].answer(true)); await r.run();
    assert.deepEqual(r.sent, [{ t: 'warpAns', id: '1', yes: true }], k); assert.ok(r.game.follow); assert.deepEqual(r.notes, []);
  }
  const r = rig(); await r.run(); assert.deepEqual(r.sent, [{ t: 'warpAns', id: '1', yes: false }]); assert.equal(r.game.follow, false); assert.ok(r.now() >= OPEN_MS && r.now() < OPEN_MS + 1500); assert.ok(!r.boxes[0].open); assert.match(r.notes[0], /答えがなかった/);
});
test('窓: もう 一度 飛んだら 新しい 窓に かわる・消える・場面が 始まったら 出し直す・同じ 物が 2回 来ても 1つ', async () => {
  let r = rig(); r.at(2000, () => { r.run({ id: '2', text: 'B' }); }); r.at(4000, () => { assert.ok(!r.boxes[0].open); r.boxes[1].answer(true); }); await r.run();
  assert.deepEqual(r.boxes.map((b) => b.text), ['A', 'B']); assert.deepEqual(r.sent, [{ t: 'warpAns', id: '2', yes: true }]);
  r = rig(); r.at(2000, () => warpAskEnd(r.game, '9')); r.at(3000, () => { assert.ok(r.boxes[0].open); warpAskEnd(r.game, '1'); }); await r.run(); assert.deepEqual(r.sent, []); assert.ok(!r.boxes[0].open && !r.game.input.busy && r.game.follow);
  r = rig(); r.at(2000, () => { r.game.busy = true; }); r.at(90000, () => { assert.deepEqual(r.sent, []); r.game.busy = false; }); r.at(92000, () => { r.run(); }); r.at(93000, () => r.boxes[1].answer(false)); await r.run(); assert.equal(r.boxes.length, 2); assert.deepEqual(r.sent, [{ t: 'warpAns', id: '1', yes: false }]);
});
