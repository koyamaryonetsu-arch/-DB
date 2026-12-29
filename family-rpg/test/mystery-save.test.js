// 謎解きの扉の 続きの 記録（world/mystery-save.js・server/mystery-file.js）: どの 遊び・★・どの 段でも、書いて 読んで 同じ・入れ直しの 後も 最後まで・ごほうびは 1回だけ
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Bot } from './helpers.js';
import { answers, joinParty } from './qb-helpers.js';
import { fixedWorld } from './c9a-play.js';
import { crew, tick, extra } from './famdun-play.js';
import { put, look, findAll, solveGate, solveAll, finish } from './mystery-play.js';
import { sy, act as sact, readAll, answerNow, goodAnswer, doIt } from './mystery-story-play.js';
import { startFdRun, joinFdRun, leaveFd, fdRunOf, fdInside, fdEscape, KEPT } from '../public/js/shared/world/family-dungeon.js';
import { keepAllMy } from '../public/js/shared/world/mystery.js';
import { enc, dec, rowsOf, recOf, outOf, MAX_KEEP, FORM } from '../public/js/shared/world/mystery-save.js';
import { fdOf, FD_LOBBY, FD_LIST, clearedOf, markClear, isFdRunMap } from '../public/js/shared/data/family-dungeon.js';
import { MY_PLACES } from '../public/js/shared/maps/mystery-maps.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { personOf } from '../public/js/shared/mystery-logic.js';
import { STORY1 as T } from '../public/js/shared/data/mystery-story1.js';
import { fileMyStore, MYSTERY_FILE } from '../server/mystery-file.js';
import { localMyStore } from '../public/js/client/offline.js';

const clone = (v) => JSON.parse(JSON.stringify(v));
const mem = (text = '') => ({ text, n: 0, load() { return this.text; }, save(t) { this.text = t; this.n++; } });
const act = (b, id, a, v) => { const n = b.msgs.length; b.send({ t: 'my', k: 'act', id, a, v }); return b.msgs.slice(n).filter((m) => m.t === 'my' && m.k === 'card').pop()?.card || null; };
const ids = (bots) => bots.map((b) => b.s.charId);
const recs = (store) => JSON.parse(store.text || '{"list":[]}').list;
const until = async (world, bots, f, what, max = 600) => { for (let i = 0; i < max; i++) { if (f()) return; await tick(world, bots, 10); } assert.fail(`来ない: ${what}`); };
async function begin(seed, n, mode, star, { prac = false } = {}) {
  const { world, bots } = await crew(seed, n, star === 1 ? 60 : 200), store = mem(); world.myStore = store; for (const b of bots) markClear(b.s.char, fdOf('chase'), 1);
  const run = startFdRun(world, bots.map((b) => b.s), mode, star, prac); await tick(world, bots, 3);
  return { world, bots, run, store, P: MY_PLACES[run.st.key], mode, star, prac };
}
// サーバーを 入れ直す（家族の セーブと、続きの 記録だけが のこる）。who … もどって 来る 人の 番号
//   hard … 強く 止まる: その 時までに 書いて あった 物だけ（o.disk）
async function restart(o, who = o.bots.map((_, i) => i), later = 0, hard = false) {
  const w1 = o.world; let data = hard ? clone(o.disk.d) : null; if (!hard) { keepAllMy(w1); const was = w1.storage; w1.storage = { save: (d) => { data = clone(d); } }; w1.markDirty(); w1.saveNow({ urgent: true }); w1.storage = was; }
  const store = mem(o.store.text), world = fixedWorld(900 + later, { data, myStore: store }), bots = []; const t0 = w1.now() + later, now0 = world.now(); world.now = ((f) => () => f() - now0 + t0)(world.now);
  for (const i of who) { const b = new Bot(world, o.bots[i].name); await b.login(); b.send({ t: 'play', id: o.bots[i].s.charId }); await b.settle(); b.s.repelUntil = 1e15; bots.push(b); }
  for (const b of bots.slice(1)) await joinParty(world, bots[0], b);
  return onDisk({ ...o, world, bots, store });
}
const onDisk = (o) => { const disk = { d: null }; o.world.storage = { save: (d) => { disk.d = clone(d); } }; o.world.markDirty(); o.world.saveNow({ urgent: true }); return { ...o, disk }; };
const rowOf = (o, b = o.bots[0]) => rowsOf(o.world, b.s.charId, o.mode, o.star, o.prac);
async function resume(o, list = o.bots) {
  const r = rowOf(o, list[0])[0]; assert.ok(r, '記録が ある'); const run = startFdRun(o.world, list.map((b) => b.s), o.mode, o.star, o.prac, null, r.id); assert.ok(run, '開ける');
  await tick(o.world, o.bots, 2); return { ...o, run };
}
// もどす 時に 直す 物（時こく・立って いる 所・待つ 時計）の ほかは、1つも かわらない
function shape(G, d = 0) {
  const g = dec(enc(G)); for (const k of ['walk', 'plate', 'bad', 'crack', 't', 'late', 'left', 'why', 'clock', 'wait', 'last']) delete g[k];
  for (const q of Object.values(g.gates || {})) if (q.till) q.till -= d; if (g.shut) g.shut -= d;
  if (g.scene?.done) g.scene.done = {}; for (const p of Object.values(g.p || {})) { delete p.off; delete p.stall; delete p.t; }
  if (g.ph === 'ask') { g.ph = 'look'; if ('yes' in g) g.yes = {}; if ('ask' in g) g.ask = null; } return g;
}
const books = (st) => new Map([...st.who].map(([id, p]) => [id, { notes: p.notes, hints: p.hints, seen: p.seen, lv: p.lv }]));
const PHASE = { fight: 'ready', again: 'ready' };
// 今の 段を 書いて、入れ直した 世界で 読んで、くらべる
async function same(o, name) {
  const at = `${o.mode}★${o.star} ${name}`, st = o.run.st, G = shape(st.G), W = books(st), ph = PHASE[st.ph] || st.ph, lines = st.lines, then = st.then;
  const hp = ph === 'ready' && st.foe ? st.foe.enemies.reduce((a, e) => a + Math.max(0, e.hp), 0) / st.foe.enemies.reduce((a, e) => a + e.maxHp, 0) : st.left, ms = o.world.now() - o.run.t0;
  const o2 = await restart(o, undefined, 3600000 * 5), r = rowOf(o2)[0]; assert.ok(r, `${at} 記録`);
  const run = startFdRun(o2.world, o2.bots.map((b) => b.s), o.mode, o.star, o.prac, null, r.id); assert.ok(run, `${at} 開ける`); const s2 = run.st, d = o2.world.now() - recOf(o2.world, run.rid).at;
  assert.deepEqual(shape(s2.G, d), G, `${at} 中み`); if (then !== 'notes') assert.deepEqual(books(s2), W, `${at} 手帳`); /* 名探偵の 始まりの 話の 途中: 事件の あらましは、とちゅうから 入る 人と 同じく 先に 配る */ assert.equal(s2.ph, ph, at); if (ph === 'scene') { assert.deepEqual(s2.lines, lines, at); assert.equal(s2.then, then, at); }
  if (ph === 'ready') { assert.equal(s2.left, hp, `${at} 体力`); assert.equal(!!s2.strong, !!st.strong, at); }
  assert.equal(o2.world.now() - run.t0, ms, `${at} 遊んだ 時間だけ`); assert.equal(!!run.prac, !!o.prac, at);
  await tick(o2.world, o2.bots, 30); return { ...o2, run };
}
const lose = async (o) => { const { world, bots, run } = o; await until(world, bots, () => run.st.ph === 'fight' && run.st.foe && world.battles.size, '戦い'); const b = run.st.foe; for (const e of b.enemies) e.hp = Math.round(e.maxHp * 0.4); b.pendingEnd = { outcome: 'lose' }; for (let i = 0; i < 900 && run.st.ph === 'fight'; i++) await tick(world, bots, 1); assert.notEqual(run.st.ph, 'fight', '負け'); };
// 遊びを 進めながら、段ごとに 止まる
const DRIVE = {
  async* escape(o) {
    const { world, bots, run, P } = o; await until(world, bots, () => run.st.ph === 'scene', '始まりの 話'); yield '始まりの話'; await until(world, bots, () => run.st.ph === 'play', '始まり'); yield '始まり';
    for (const [i, layer] of P.flow.entries()) { findAll(world, bots, run, P, layer); if (!i) yield '途中'; for (const id of layer) await solveGate(world, bots, run, P, id); if (!i) { const q = Object.values(run.st.G.gates).find((x) => !x.open); if (q) q.till = world.now() + 9000; yield '解いた直後'; if (q) q.till = 0; } }
    if (run.st.ph === 'scene') yield '最後の扉の話';
  },
  async* case(o) {
    const { world, bots, run, P } = o, G = run.st.G; if (run.st.ph === 'play') await tick(world, bots, 3); assert.equal(run.st.ph, 'scene'); yield '始まりの話'; await until(world, bots, () => run.st.ph === 'play', '始まり'); yield '始まり';
    for (const b of bots) for (const c of G.clues) if (G.own[c.id] === b.s.charId && !G.found[b.s.charId]?.includes(c.id)) { if (c.spot) { const s = P.spots.find((x) => x.id === c.spot); look(world, b, s.at, s.wall); } else { const k = look(world, b, P.seats[personOf(G, c.by).at]); act(b, k.id, 'more'); } }
    yield '途中'; look(world, bots[0], P.table); act(bots[0], 'table', 'go'); assert.equal(G.ph, 'ask'); yield '返事待ち'; act(bots[1], 'ready', 'yes'); assert.equal(G.ph, 'vote'); yield '推理の始まり';
    act(bots[0], 'vote', 'try', { who: Object.keys(G.role).find((x) => x !== G.c), clue: '' }); yield '1人が答えた'; act(bots[1], 'vote', 'try', { who: Object.keys(G.role).find((x) => x !== G.c), clue: '' }); assert.equal(run.st.ph, 'scene'); yield '真相の話';
  },
  async* story(o) {
    const { world, bots, run } = o, G = run.st.G, agree = () => { for (const b of bots) if (sy(b)?.ask && !sy(b).ask.mine) sact(b, 'yes'); }; await tick(world, bots, 40); assert.equal(G.ph, 'scene'); yield '始まりの話'; await readAll(world, bots); yield '始まり';
    for (const r of ['study', 'hall']) sact(bots[0], 'go', { room: r }); for (let i = 0; i < 40; i++) for (const b of bots) { const s = sy(b), q = s?.spots?.find((x) => !x.seen); if (q) sact(b, 'look', { spot: q.id, ...(q.parts ? { part: q.parts.find((x) => !x.seen)?.id } : {}) }); } yield '途中';
    sact(bots[0], 'next'); if (G.ph === 'ask') yield '返事待ち'; agree(); assert.equal(G.ph, 'quiz'); yield '答え合わせ'; answerNow(bots[0], goodAnswer(T)); yield '答え合わせの途中'; for (let i = 0; i < 9; i++) for (const b of bots) answerNow(b, goodAnswer(T)); if (G.ph === 'scene') yield '章の終わりの話'; await readAll(world, bots); assert.equal(G.ch, 2);
    yield '第2章'; sact(bots[0], 'next'); agree(); for (let i = 0; i < 9; i++) for (const b of bots) answerNow(b, goodAnswer(T)); await readAll(world, bots); assert.equal(G.ph, 'bell'); yield 'ひらめき'; for (const b of bots) doIt(b, ['pairs', { id: G.bell }]); await readAll(world, bots); assert.equal(G.ch, 3); yield '第3章';
    sact(bots[0], 'next'); agree(); await readAll(world, bots); assert.equal(G.ch, 4); assert.equal(G.ph, 'quiz'); yield '推理ショー'; answerNow(bots[0], goodAnswer(T)); yield '推理ショーの途中'; for (const b of bots.slice(1)) answerNow(b, goodAnswer(T)); await readAll(world, bots); yield '推理ショー2問目';
    for (let i = 0; i < 12 && G.ph !== 'off'; i++) { for (const b of bots) answerNow(b, goodAnswer(T)); await readAll(world, bots); }
  },
};
for (const [mode, star] of ['escape', 'case'].flatMap((m) => [1, 2, 3, 4, 5].map((s) => [m, s]))) test(`${mode === 'escape' ? '脱出' : '名探偵'}★${star}: どの 段で 切れても、書いて 読んで 同じ。ごほうびは 1回だけ`, async () => {
  const o = await begin(6100 + star, 2, mode, star), { world, bots, run, store } = o, seen = [];
  for await (const name of DRIVE[mode === 'case' && star === 1 ? 'story' : mode](o)) { seen.push(name); await same(o, name); }
  await until(world, bots, () => run.st.ph === 'ready', 'ボスの 手前'); let b = await same(o, 'ボスの手前'); await lose(o); b = await same(o, '負けた後'); assert.equal(b.run.st.left, run.st.foe.enemies.reduce((a, e) => a + e.hp, 0) / run.st.foe.enemies.reduce((a, e) => a + e.maxHp, 0));
  assert.ok(seen.length > 4, seen.join());
  // 入れ直した 方で 勝つ
  const w2 = b.world; b.bots.forEach((x) => { x.s.char.hp = 9999; }); await until(w2, b.bots, () => b.run.st.ph === 'fight' && b.run.st.foe && w2.battles.size, '戦い'); const f = b.run.st.foe; assert.ok(f.enemies.reduce((a, e) => a + e.hp, 0) < f.enemies.reduce((a, e) => a + e.maxHp, 0) * 0.5, '減った 体力の まま');
  for (const e of f.enemies.slice()) f.kill(e); f.checkEnd(); await until(w2, b.bots, () => ['won', 'scene', 'play'].includes(b.run.st.ph) || b.run.hall, '勝ち'); assert.ok(recs(b.store).every((r) => r.st.ph === 'won' && r.who.length === 2) && recs(b.store).length < 2, '戦いの 手前の 続きは もう 無い');
  for (let i = 0; i < 40 && !b.run.hall; i++) { await readAll(w2, b.bots); await tick(w2, b.bots, 40); } assert.ok(b.run.hall, '宝箱の 部屋'); const d = fdOf(mode); for (const x of b.bots) assert.ok(clearedOf(x.s.char, d) >= star, '★');
  for (const x of b.bots) leaveFd(w2, x.s); keepAllMy(w2); assert.equal(recs(b.store).length, 0); assert.deepEqual(rowOf(b), []); assert.ok(recs(store).length <= 1);
});

const q0 = MAPS[FD_LOBBY].fdProps.find((o) => o.door !== undefined && FD_LIST[o.door].id === 'escape');
// 扉の 前で 押す。pick … [[文の 一部, 番号], …]。もどりちは、その 間に とどいた 台本
async function door(o, b, pick) {
  const { world, bots } = o; answers(b, pick); world.placeSession(b.s, FD_LOBBY, q0.x, Math.ceil(q0.y) + 0.5, 'up', true); await tick(world, bots, 3); const n = b.msgs.length;
  b.send({ t: 'interact', kind: 'tile', x: Math.floor(q0.x), y: Math.ceil(q0.y) - 1 }); for (let k = 0; k < 120 && b.s.busy; k++) await tick(world, bots); await tick(world, bots, 6); return JSON.stringify(b.msgs.slice(n));
}
const said = (b, t) => b.msgs.filter((m) => m.t === 'toast' && m.text === t).length;
const GAME_AT = { escape: 0, case: 1 };
const go = (o, how, end) => [['謎解きの扉', GAME_AT[o.mode]], ['練習する', how], [' ', 0], ...end];
const half = async (o) => { const { world, bots, run, P } = o; await until(world, bots, () => run.st.ph === 'play' && (run.st.G.intro || run.st.G.begun), '始まり'); if (o.mode === 'escape') { findAll(world, bots, run, P, P.flow[0]); for (const id of P.flow[0]) await solveGate(world, bots, run, P, id); } else await readAll(world, bots); await tick(world, bots, 70); };
const win = async (o) => { const { world, bots, run } = o; await until(world, bots, () => run.st.ph === 'fight' && run.st.foe && world.battles.size, '戦い'); for (const e of run.st.foe.enemies.slice()) run.st.foe.kill(e); run.st.foe.checkEnd(); };

test('脱出: 2人とも やめる → 3分より 長く おく → 入れ直す → 別の 人が 先頭で、前に いなかった 人も 入れて 最後まで。時間は 遊んだ 分だけ・ごほうびは 1回だけ', async () => {
  let o = await begin(6300, 3, 'escape', 1); const { world, bots, run, store } = o; await half(o); const ms = world.now() - run.t0, seen = clone(run.st.G.clues.map((c) => c.seen)), last = bots[2]; assert.ok(store.n > 0, '遊んで いる 間も 書く');
  leaveFd(world, last.s); // 3人目の 名前も のこる
  for (const b of bots.slice(0, 2)) { b.send({ t: 'my', k: 'quit' }); assert.equal(b.s.map, FD_LOBBY); assert.equal(said(b, KEPT), 1, '記録したと 知らせる'); } await tick(world, bots, 4400); assert.ok(!world.fdRuns.size, '空の 冒険は 片付く'); assert.equal(recs(store).length, 1);
  assert.deepEqual(recs(store)[0].who.map((w) => w[0]).sort(), ids(bots).sort()); assert.ok(Math.abs(recs(store)[0].ms - ms) < 500, 'やめて いた 間は 数えない');
  o = await restart(o, [1, 0]); const [B, A] = o.bots, C = await extra(o.world, 3, 60); await joinParty(o.world, B, C); o.bots.push(C); for (const b of o.bots) { b.s.char.level = 60; markClear(b.s.char, fdOf('chase'), 1); o.world.placeSession(b.s, FD_LOBBY, q0.x, Math.ceil(q0.y) + 1.5, 'up', true); } await tick(o.world, o.bots, 3);
  const text = await door(o, B, go(o, 0, [['★1', 0]])); assert.match(text, /続きから/); assert.match(text, new RegExp(`開いた扉${o.P.flow[0].length}／${o.P.gates.length}`)); assert.match(text, /最初から/); assert.ok(!/"gates"|"clues"|"ans"/.test(text), '中みは 送らない');
  o.run = fdRunOf(o.world, B.s); assert.ok(o.run && !o.run.prac); assert.equal(o.run.ids.size, 3); assert.ok(Math.abs(o.world.now() - o.run.t0 - ms) < 3000); assert.deepEqual(o.run.st.G.clues.filter((c) => o.P.flow[0].includes(c.gate)).map((c) => c.seen.length > 0), seen.map((x) => x.length > 0).filter((_, i) => o.P.flow[0].includes(run.st.G.clues[i].gate)));
  await until(o.world, o.bots, () => o.run.st.ph === 'play', '続き'); for (const layer of o.P.flow.slice(1)) { findAll(o.world, o.bots, o.run, o.P, layer); for (const id of layer) await solveGate(o.world, o.bots, o.run, o.P, id); }
  await win(o); assert.ok(await finish(o.world, o.bots, o.run)); const left = () => recs(o.store).flatMap((r) => r.who.map((w) => w[0])); for (const b of o.bots) assert.equal(clearedOf(b.s.char, fdOf('escape')), 1); assert.ok(o.run.hall);
  for (const b of o.bots) leaveFd(o.world, b.s); await tick(o.world, o.bots, 60); keepAllMy(o.world); assert.deepEqual(left(), [last.s.charId], '来なかった 人の 続きだけ のこる'); for (const b of o.bots) assert.equal(said(b, KEPT), 0);
  assert.ok(!/続きから/.test(await door(o, A, go(o, 1, [['★1', 9]]))));
});
test('1人だけで 挑戦の 続き: 職業と 装備の 窓を 通って 入れて、勝てば ★。練習の 続きは 練習の まま（ごほうび なし）', async () => {
  let o = await begin(6310, 2, 'case', 1); await half(o); for (const b of o.bots) leaveFd(o.world, b.s); o = await restart(o, [0]); let [A] = o.bots; markClear(A.s.char, fdOf('chase'), 1);
  const text = await door(o, A, [['謎解きの扉', 1], ['挑戦の続きから', 0], ['続きから', 0]]); assert.match(text, /第1章/); o.run = fdRunOf(o.world, A.s); assert.ok(o.run && !o.run.prac && o.run.st.G.ph === 'look'); assert.equal(o.run.ids.size, 1);
  o.run.st.M.boss(); o.run.st.G.ph = 'off'; await win(o); for (let i = 0; i < 40 && !o.run.hall; i++) { await readAll(o.world, o.bots); await tick(o.world, o.bots, 40); } assert.ok(o.run.hall); assert.equal(clearedOf(A.s.char, fdOf('case')), 1);
  // 練習
  o = await begin(6311, 1, 'escape', 1, { prac: true }); await half(o); o.bots[0].send({ t: 'my', k: 'quit' }); o = await restart(o); [A] = o.bots; markClear(A.s.char, fdOf('chase'), 1); const was = JSON.stringify(A.s.char.items) + A.s.char.gold;
  assert.equal(rowsOf(o.world, A.s.charId, 'escape', 1, false).length, 0, '挑戦には 出ない'); assert.equal(rowOf(o).length, 1); await door(o, A, [['謎解きの扉', 0], ['練習する', 0], ['続きから', 0]]); o.run = fdRunOf(o.world, A.s); assert.ok(o.run.prac && A.s.prac);
  assert.ok(Object.values(o.run.st.G.gates).some((q) => q.open)); answers(A, [['もう一度', 1]]); o.run.st.M.boss(); await win(o); for (let i = 0; i < 300 && A.s.map !== FD_LOBBY; i++) await tick(o.world, o.bots, 20); assert.equal(A.s.map, FD_LOBBY); assert.equal(clearedOf(A.s.char, fdOf('escape')), 0); assert.equal(JSON.stringify(A.s.char.items) + A.s.char.gold, was); assert.equal(recs(o.store).length, 0);
});
test('「最初から」: 確かめてから。選んだ 人だけ 名前が 外れ、ほかの 人の 続きは のこる。やめれば 何も 消えない', async () => {
  let o = await begin(6320, 2, 'escape', 1); await half(o); for (const b of o.bots) leaveFd(o.world, b.s); await tick(o.world, o.bots, 5); const [A, B] = o.bots, id = recs(o.store)[0].id;
  for (const b of o.bots) o.world.placeSession(b.s, FD_LOBBY, q0.x, Math.ceil(q0.y) + 1.5, 'up', true);
  let t = await door(o, A, go(o, 0, [['最初から遊ぶ？', 1], ['続きから', 1]])); assert.match(t, /前の続きは消える/); assert.ok(!fdRunOf(o.world, A.s)); assert.equal(recs(o.store)[0].who.length, 2, 'やめる');
  t = await door(o, A, go(o, 0, [['最初から遊ぶ？', 9], ['続きから', 2]])); assert.ok(!fdRunOf(o.world, A.s)); assert.equal(recs(o.store)[0].who.length, 2);
  await door(o, A, go(o, 0, [['最初から遊ぶ？', 0], ['続きから', 1]])); const run = fdRunOf(o.world, A.s); assert.ok(run && run.rid !== id); assert.ok(Object.values(run.st.G.gates).every((q) => !q.open));
  assert.deepEqual(recs(o.store).find((r) => r.id === id).who.map((w) => w[0]), [B.s.charId]); await tick(o.world, o.bots, 80); assert.equal(rowOf(o, A).length, 1); assert.equal(rowOf(o, B).length, 2, '前のと 今の'); assert.ok(!rowOf(o, A).some((r) => r.id === id));
  // 最後の 1人も 外れたら 消える
  for (const b of o.bots) leaveFd(o.world, b.s); await tick(o.world, o.bots, 5); for (const b of o.bots) o.world.placeSession(b.s, FD_LOBBY, q0.x, Math.ceil(q0.y) + 1.5, 'up', true); await door(o, B, go(o, 0, [['最初から遊ぶ？', 0], ['続きから', 2]])); assert.ok(!recs(o.store).some((r) => r.id === id));
});
test('続きを 開く 前に 家族が もう 中に いる・まだ 空の まま のこって いる: 2つ目を 作らない', async () => {
  let o = await begin(6330, 2, 'escape', 1); await half(o); const [A, B] = o.bots, run = o.run; const rid = run.rid; leaveFd(o.world, A.s); await tick(o.world, o.bots, 5); assert.match(rowOf(o, A)[0].line, /今、.*が中にいる/);
  (o.world.fdGo ||= []).push({ list: [A.s], id: 'escape', star: 1, save: rid, wait: 0 }); await until(o.world, o.bots, () => fdRunOf(o.world, A.s), '入る'); assert.equal(fdRunOf(o.world, A.s), run); assert.equal(o.world.fdRuns.size, 1); assert.equal(fdInside(o.world, run).length, 2);
  for (const b of o.bots) leaveFd(o.world, b.s); await tick(o.world, o.bots, 5); assert.equal(o.world.fdRuns.size, 1, 'まだ 空で のこって いる'); const G = shape(run.st.G); (o.world.fdGo ||= []).push({ list: [B.s], id: 'escape', star: 1, save: rid, wait: 0 }); await until(o.world, o.bots, () => fdRunOf(o.world, B.s), '入る'); await tick(o.world, o.bots, 5);
  assert.equal(o.world.fdRuns.size, 1); assert.equal(recs(o.store).length, 1); assert.deepEqual(shape(fdRunOf(o.world, B.s).st.G).gates, G.gates); assert.deepEqual(fdRunOf(o.world, B.s).st.G.clues.map((c) => c.seen), G.clues.map((c) => c.seen), '手がかりの 気づく 人だけ、いる 人へ');
});
test('みんな 切れた 時・糸で 帰った 時も のこる。サーバーを 入れ直して もどった 人には、広間で 知らせる', async () => {
  let o = await begin(6340, 2, 'case', 1); await half(o); const { world, bots, run, store } = o; run.st.G.p[bots[0].s.charId].said = {}; run.st.G.tmp = 7; world.offline = false; for (const b of bots) world.disconnect(b.s, b.s.conn); await tick(world, [], 3); assert.equal(dec(recs(store)[0].st).G.tmp, 7, '切れた 時に 書く');
  o = await restart(o); for (const b of o.bots) { await tick(o.world, o.bots, 5); assert.ok(!isFdRunMap(b.s.map)); assert.equal(said(b, KEPT), 1); }
  o = await resume(o); fdEscape(o.world, o.bots[0].s); assert.equal(said(o.bots[0], KEPT), 2); assert.equal(o.bots[0].s.map, FD_LOBBY);
});
test('合わない・壊れた 記録: 落ちない。「開けない」と 言って、最初から 遊べる', async () => {
  for (const [n, mess] of [(r) => { r.v = FORM + 1; }, (r) => { r.st.G.gates.zzz = r.st.G.gates[Object.keys(r.st.G.gates)[0]]; }, (r) => { r.st.G.clues[0].spot = 'nai'; }, (r) => { r.st.key = 'e9'; }, (r) => { delete r.st.G; }, (r) => { r.st.who = { $: 'zz' }; }, (r) => { r.st.G.clues[0].seen = null; }, (r) => { r.st.G.gates[Object.keys(r.st.G.gates)[0]].type = 'constructor'; }].entries()) {
    let o = await begin(6350 + n, 2, 'escape', 1); await half(o); for (const b of o.bots) leaveFd(o.world, b.s); const j = JSON.parse(o.store.text); mess(j.list[0]); o.store.text = JSON.stringify(j); o.world.fdRuns.clear(); o = await restart(o); const [A] = o.bots; for (const b of o.bots) { markClear(b.s.char, fdOf('chase'), 1); o.world.placeSession(b.s, FD_LOBBY, q0.x, Math.ceil(q0.y) + 1.5, 'up', true); }
    const t = await door(o, A, go(o, 0, [['開けない', 0], ['続きから', 0]])); assert.match(t, /作り直しがあって開けない/, `${n}`); const run = fdRunOf(o.world, A.s); assert.ok(run, `${n}`); assert.ok(Object.values(run.st.G.gates).every((q) => !q.open)); assert.ok(!(recs(o.store).find((r) => r.id === j.list[0].id)?.who || []).some((w) => w[0] === A.s.charId));
  }
  let o = await begin(6360, 1, 'case', 1, { prac: true }); await half(o); leaveFd(o.world, o.bots[0].s); const j = JSON.parse(o.store.text), G = j.list[0].st.G; G.all.push('nai_card'); o.store.text = JSON.stringify(j); o.world.fdRuns.clear(); o = await restart(o); assert.equal(startFdRun(o.world, [o.bots[0].s], 'case', 1, true, null, j.list[0].id), null); assert.equal(o.bots[0].s.map, FD_LOBBY);
  for (const bad of ['', '{', 'null', '[]', '{"list":5}', '{"list":[null,5,{},{"id":"a","game":"x"},{"id":"b","game":"case","star":1,"at":1,"who":[]}]}']) { const r = await begin(6361, 1, 'escape', 1, { prac: true }); r.world.myRecs = null; r.world.myStore = mem(bad); assert.deepEqual(rowOf(r), []); await tick(r.world, r.bots, 80); assert.equal(rowOf(r).length, 1); }
});
test('置き場所が 無い・書けない 時も 遊べる。数は 40まで（古い 物から。遊んで いる 物は のこす）', async () => {
  for (const st of [null, {}, { load() { throw new Error('x'); }, save() { throw new Error('x'); } }]) { const o = await begin(6370, 2, 'escape', 1); o.world.myRecs = null; o.world.myStore = st; await half(o); for (const b of o.bots) leaveFd(o.world, b.s); assert.equal(rowOf(o).length, 1); const p = await resume(o); assert.ok(p.run); }
  const o = await begin(6371, 1, 'escape', 1, { prac: true }), r = JSON.parse((await tick(o.world, o.bots, 70), o.store.text)).list[0], list = Array.from({ length: 60 }, (_, i) => ({ ...r, id: `x${i}`, at: r.at + 1000 + i })); o.world.myRecs = null; o.store.text = JSON.stringify({ list: [r, ...list] }); await half(o);
  const l = recs(o.store); assert.equal(l.length, MAX_KEEP); assert.ok(l.some((x) => x.id === o.run.rid)); assert.ok(l.some((x) => x.id === 'x59') && !l.some((x) => x.id === 'x0'));
});
test('ファイル: 別の 名前で 書いて 入れかえる・壊れて いれば 記録なし（よけて おく）・書けなくても 落ちない。ブラウザの 置き場所も 同じ', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mys-')), file = path.join(dir, MYSTERY_FILE), wait = async (f) => { for (let i = 0; i < 300 && !f(); i++) await new Promise((r) => setTimeout(r, 10)); assert.ok(f()); }, err = console.error; let msgs = 0; console.error = () => { msgs++; };
  try {
    let s = fileMyStore(dir); assert.equal(s.load(), ''); for (let i = 0; i < 30; i++) s.save(`{"list":[${i}]}`); await wait(() => fs.existsSync(file) && fs.readFileSync(file, 'utf8') === '{"list":[29]}'); s.save('{"list":[30]}'); s.flush(); assert.equal(fs.readFileSync(file, 'utf8'), '{"list":[30]}'); await new Promise((r) => setTimeout(r, 100)); assert.equal(fs.readFileSync(file, 'utf8'), '{"list":[30]}'); assert.equal(fileMyStore(dir).load(), '{"list":[30]}'); assert.equal(msgs, 0);
    // 書いて いる 間に flush した 時も、古い 物に もどらない
    const big = `{"list":["${'a'.repeat(3e6)}"]}`; for (const ms of [0, 0, 1, 2, 3, 5, 8]) { s.save(big); await new Promise((r) => (ms ? setTimeout(r, ms) : setImmediate(r))); s.save('{"list":[31]}'); s.flush(); await new Promise((r) => setTimeout(r, 60)); assert.equal(fs.readFileSync(file, 'utf8'), '{"list":[31]}'); } s.save('{"list":[32]}'); await wait(() => fs.readFileSync(file, 'utf8') === '{"list":[32]}');
    fs.writeFileSync(file, '{"list":['); assert.equal(fileMyStore(dir).load(), ''); assert.ok(fs.existsSync(`${file}.broken`)); assert.ok(msgs > 0);
    s = fileMyStore(path.join(dir, 'nai')); s.save('{}'); await wait(() => s.bad); s.flush(); assert.ok(s.bad);
  } finally { console.error = err; fs.rmSync(dir, { recursive: true, force: true }); }
  const box = new Map(), ls = localMyStore({ getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) }); ls.save('{"list":[]}'); assert.equal(ls.load(), '{"list":[]}'); const ng = localMyStore({ getItem() { throw new Error(); }, setItem() { throw new Error(); } }); assert.equal(ng.load(), ''); ng.save('x'); assert.ok(ng.bad);
});
test('書く 形: Map・Set・undefined・Infinity・「$」の 名前も そのまま もどる', () => {
  const v = { a: undefined, b: [1, undefined, null, Infinity, -Infinity], c: new Map([['x', new Set([1, { z: undefined }])], [3, { $: 'm', v: [] }]]), d: { $: 1 }, e: '', f: 0, g: false, h: [] }; v.h.length = 2;
  const w = dec(JSON.parse(JSON.stringify(enc({ ...v, h: [] })))); assert.deepEqual(w, { ...v, h: [] }); assert.ok('a' in w); assert.ok(Number.isNaN(dec(enc(NaN)))); assert.throws(() => enc({ f() {} })); assert.throws(() => enc(new Date())); assert.throws(() => dec({ $: 'q' }));
});
test('1人だけで 勝つ: 勝った 人の 続きだけ 消え、いなかった 人には のこる（入れ直しても）。開けて 勝てる・勝った 人を 連れて 行ける・ほうびは その 回に 1人 1回', async () => {
  let o = await begin(6380, 2, 'escape', 1); await half(o); o.run.st.M.boss(); await tick(o.world, o.bots, 70); const id = o.run.rid, first = o.bots; leaveFd(o.world, first[1].s); assert.equal(rowOf(o, first[1]).length, 1);
  await win(o); for (let i = 0; i < 600 && o.run.st.ph === 'fight'; i++) await tick(o.world, o.bots, 1); const left = () => { assert.deepEqual(recs(o.store).find((r) => r.id === id).who.map((w) => w[0]), [first[1].s.charId]); assert.deepEqual(rowOf(o, first[1]).map((r) => r.id), [id]); assert.match(rowOf(o, first[1])[0].line, /ソラと.*最後の戦いの手前/, '勝った 印は わたらない・名前は のこる'); }, only = () => { left(); assert.equal(recs(o.store).length, 1); assert.deepEqual(rowOf(o, first[0]), []); };
  left(); assert.match(rowOf(o, first[0])[0].line, /宝箱の部屋の手前/); await until(o.world, o.bots, () => o.run.hall, '宝箱の 部屋'); left();
  const gold = (b) => b.s.char.gold, paid = () => o.bots.map(gold); let was = paid(); leaveFd(o.world, first[0].s); const got = gold(first[0]) - was[0]; assert.ok(got > 0); assert.equal(gold(first[1]), was[1]); was = paid(); await tick(o.world, o.bots, 80); keepAllMy(o.world); only(); assert.deepEqual(paid(), was);
  // 入れ直して、いなかった 人が 先頭で、勝った 人を 連れて 行く
  const e = await restart(o, [1, 0]); assert.deepEqual(rowOf(e, e.bots[1]), []); assert.match(rowOf(e)[0].line, /最後の戦いの手前/); const p = await resume(e); assert.ok(p.run.st.ph === 'ready' || p.run.st.ph === 'fight'); was = p.bots.map(gold);
  await win(p); assert.ok(await finish(p.world, p.bots, p.run)); for (const b of p.bots) leaveFd(p.world, b.s); assert.equal(recs(p.store).length, 0, 'だれも いなく なったら 消える'); const now = p.bots.map(gold); assert.ok(now[0] > was[0]); await tick(p.world, p.bots, 80); for (const b of p.bots) leaveFd(p.world, b.s); keepAllMy(p.world); assert.deepEqual(p.bots.map(gold), now); assert.equal(recs(p.store).length, 0);
  for (const b of p.bots) assert.equal(clearedOf(b.s.char, fdOf('escape')), 1);
});
test('勝った 時に 切れて いた 人は、中に いた 人として 外す。やめた 後で 宝箱の 部屋へ 入った 人も、受けとるので 外す', async () => {
  let o = await begin(6381, 2, 'escape', 1); await half(o); o.run.st.M.boss(); await tick(o.world, o.bots, 70); o.bots[1].s.away = true; await win(o); for (let i = 0; i < 600 && o.run.st.ph === 'fight'; i++) await tick(o.world, o.bots, 1); assert.notEqual(o.run.st.ph, 'fight'); assert.equal(recs(o.store).length, 1); assert.deepEqual(recs(o.store)[0].who.map((w) => w[0]).sort(), ids(o.bots).sort()); assert.equal(recs(o.store)[0].st.ph, 'won');
  o = await begin(6382, 2, 'escape', 1); await half(o); o.run.st.M.boss(); await tick(o.world, o.bots, 70); leaveFd(o.world, o.bots[1].s); await win(o); await until(o.world, o.bots, () => o.run.hall, '宝箱の 部屋'); assert.equal(rowOf(o, o.bots[1]).length, 1); joinFdRun(o.world, o.run, o.bots[1].s); await tick(o.world, o.bots, 3); for (const b of o.bots) leaveFd(o.world, b.s); assert.equal(recs(o.store).length, 0);
});

// 勝った 直後まで。gold … 今の お金
const won = async (seed, mode, star, o2 = {}) => { let o = onDisk(await begin(seed, 2, mode, star, o2)); await until(o.world, o.bots, () => o.run.st.ph === 'play' && (o.run.st.G.intro || o.run.st.G.begun) || o.run.st.G.story, '始まり'); if (mode === 'case' && star === 1) { await readAll(o.world, o.bots); o.run.st.G.ph = 'off'; } o.run.st.M.boss(); await tick(o.world, o.bots, 70); await win(o); for (let i = 0; i < 900 && o.run.st.ph === 'fight'; i++) await tick(o.world, o.bots, 1); assert.notEqual(o.run.st.ph, 'fight'); return o; };
const toEnd = async (o) => { for (let i = 0; i < 60 && !o.run.hall; i++) { await readAll(o.world, o.bots); await tick(o.world, o.bots, 40); } assert.ok(o.run.hall, '宝箱の 部屋'); }, golds = (o) => o.bots.map((b) => b.s.char.gold), stars = (o) => o.bots.map((b) => clearedOf(b.s.char, fdOf(o.mode)));
for (const [mode, star] of [['case', 1], ['case', 2], ['escape', 2]]) for (const how of ['ふつうに 止める', '強く 止める', '全員 閉じて 7分']) test(`勝った 直後に ${how}（${mode}★${star}）: 続きは 終わりの 話から。★が 付いて、ごほうびは 1人 1回`, async () => {
  let o = await won(6400 + star, mode, star); const was = golds(o); if (mode === 'case') await tick(o.world, o.bots, 20); else assert.ok(!o.run.hall);
  if (how.startsWith('全員')) { o.world.offline = false; for (const b of o.bots) o.world.disconnect(b.s, b.s.conn); await tick(o.world, [], 8400); assert.equal(o.world.fdRuns.size, 0); assert.equal([...o.world.sessions.values()].filter((s) => s.inWorld).length, 0); }
  assert.deepEqual(golds(o), was, 'まだ もらって いない'); o = await restart(o, undefined, 0, how.startsWith('強く')); assert.deepEqual(stars(o), [0, 0]); for (const b of o.bots) { const l = rowOf(o, b); assert.equal(l.length, 1); assert.match(l[0].line, mode === 'case' ? /最後の話の手前/ : /宝箱の部屋の手前/); }
  o = await resume(o); assert.ok(['won', 'play', 'scene'].includes(o.run.st.ph)); if (mode === 'case') { await until(o.world, o.bots, () => (star === 1 ? sy(o.bots[0])?.scene?.id === 'end' : o.run.st.ph === 'scene'), '終わりの 話'); }
  await toEnd(o); assert.deepEqual(stars(o), [star, star]); const d = o.disk.d; assert.ok(Object.values(d.characters).every((c) => clearedOf(c, fdOf(mode)) === star), '★は すぐ 書いて ある');
  for (const b of o.bots) leaveFd(o.world, b.s); const now = golds(o); now.forEach((g, i) => assert.ok(g > was[i])); assert.equal(recs(o.store).length, 0); o = await restart(o, undefined, 0, true); assert.deepEqual(golds(o), now, '書いて ある'); assert.deepEqual(rowOf(o), []); assert.deepEqual(rowOf(o, o.bots[1]), []);
});
test('宝箱の 部屋で 強く 止まる: ★は のこる。宝箱が まだの 人だけ、続きから 1回 もらえる（もらった 人を 連れて 行っても、その 人の 2回目は 無い）', async () => {
  let o = await won(6410, 'escape', 2); await toEnd(o); const was = golds(o); leaveFd(o.world, o.bots[0].s); const a1 = golds(o)[0]; assert.ok(a1 > was[0]); assert.equal(golds(o)[1], was[1]);
  o = await restart(o, [1, 0], 0, true); assert.deepEqual(stars(o), [2, 2]); assert.deepEqual(golds(o), [was[1], a1]); assert.equal(rowOf(o, o.bots[0]).length, 1); assert.deepEqual(rowOf(o, o.bots[1]), []);
  o = await resume(o); await toEnd(o); for (const b of o.bots) leaveFd(o.world, b.s); assert.ok(golds(o)[0] > was[1]); assert.equal(golds(o)[1], a1, '2回目は 無い'); assert.equal(recs(o.store).length, 0);
});
test('勝った 続きを 2人が べつべつに 開いても、1人 1回ずつ。先の 人が 宝箱の 部屋に いる 間でも', async () => {
  let o = await won(6411, 'escape', 2); o = await restart(o); const [A, B] = o.bots, was = golds(o), id = rowOf(o)[0].id, open = (b) => startFdRun(o.world, [b.s], 'escape', 2, false, null, id);
  const r1 = open(A); await toEnd({ ...o, run: r1 }); const r2 = open(B); assert.ok(r2 && r2 !== r1); assert.equal(fdRunOf(o.world, A.s), r1); assert.ok(r1.hall); leaveFd(o.world, A.s); assert.ok(golds(o)[0] > was[0]); const a1 = golds(o)[0];
  joinFdRun(o.world, r2, A.s); await toEnd({ ...o, run: r2 }); for (const b of o.bots) leaveFd(o.world, b.s); assert.equal(golds(o)[0], a1, '後から 入っても 2回目は 無い'); assert.ok(golds(o)[1] > was[1]); await tick(o.world, o.bots, 80); keepAllMy(o.world); assert.equal(recs(o.store).length, 0); assert.deepEqual(stars(o), [2, 2]);
  // 2つとも 宝箱の 部屋に なって から、片方で もらって、もう 片方へ 入る
  o = await won(6416, 'escape', 2); o = await restart(o); const [C, D] = o.bots, id2 = rowOf(o)[0].id, r3 = startFdRun(o.world, [C.s], 'escape', 2, false, null, id2); await toEnd({ ...o, run: r3 }); const r4 = startFdRun(o.world, [D.s], 'escape', 2, false, null, id2); await toEnd({ ...o, run: r4 }); assert.ok(r3.hall && r4.hall && r3 !== r4);
  const w3 = golds(o); leaveFd(o.world, C.s); const c1 = golds(o)[0]; assert.ok(c1 > w3[0]); joinFdRun(o.world, r4, C.s); assert.ok(isFdRunMap(C.s.map)); for (const b of o.bots) leaveFd(o.world, b.s); assert.equal(golds(o)[0], c1, 'もう 1つの 部屋でも 2回目は 無い'); assert.ok(golds(o)[1] > w3[1]); assert.equal(recs(o.store).length, 0);
});
test('勝った 後: 終わりの 話の とちゅうで 帰った 人は その場で もらう・長く 切れて 後から もどった 人にも ★が 付く・新しく 入った 人も 1回', async () => {
  let o = await won(6412, 'case', 2); await until(o.world, o.bots, () => o.run.st.ph === 'scene', '終わりの 話'); const was = golds(o); leaveFd(o.world, o.bots[0].s); const a1 = golds(o)[0]; assert.ok(a1 > was[0]); assert.equal(stars(o)[0], 2); assert.deepEqual(rowOf(o, o.bots[0]), []); assert.equal(rowOf(o, o.bots[1]).length, 1); assert.equal(said(o.bots[0], KEPT), 0);
  joinFdRun(o.world, o.run, o.bots[0].s); await tick(o.world, o.bots, 80); assert.deepEqual(recs(o.store).flatMap((r) => r.who.map((w) => w[0])), [o.bots[1].s.charId], 'もらった 人は もう のらない'); await toEnd(o); for (const b of o.bots) leaveFd(o.world, b.s); assert.equal(golds(o)[0], a1); assert.ok(golds(o)[1] > was[1]); assert.equal(recs(o.store).length, 0);
  o = await won(6413, 'case', 2); const [A, B] = o.bots, w2 = golds(o); await until(o.world, o.bots, () => o.run.st.ph === 'scene', '終わりの 話'); o.world.handle(B.s, { t: 'quit' }, B.conn); assert.ok(!B.s.inWorld); o.bots = [A]; await toEnd(o); assert.equal(clearedOf(A.s.char, fdOf('case')), 2); B.send({ t: 'play', id: B.char.id }); await B.settle(); o.bots = [A, B]; assert.equal(rowOf(o, B).length, 1, '町へ もどっても 続きは ある'); assert.deepEqual(rowOf(o, A).length, 1); joinFdRun(o.world, o.run, B.s); await tick(o.world, o.bots, 3); for (const b of o.bots) leaveFd(o.world, b.s); assert.deepEqual(stars(o), [2, 2]); assert.ok(golds(o)[1] > w2[1]); assert.equal(recs(o.store).length, 0);
});
test('save.json に 書けない 間は、続きから 名前を 外さない', async () => {
  const o = await won(6414, 'escape', 2); await toEnd(o); let bad = true; o.world.storage = { save() { if (bad) throw new Error('x'); } }; leaveFd(o.world, o.bots[0].s); await tick(o.world, o.bots, 5); assert.equal(rowOf(o).length, 1); bad = false; await tick(o.world, o.bots, 140); assert.deepEqual(rowOf(o), []);
});
test('練習: 勝った 直後に 止まっても、続きは 練習の まま 終わる。ごほうびも ★も 無い', async () => {
  let o = await won(6415, 'case', 2, { prac: true }); const was = golds(o); o = await restart(o); o = await resume(o); assert.ok(o.run.prac); for (const b of o.bots) answers(b, [['もう一度', 1]]); for (let i = 0; i < 80 && o.bots[0].s.map !== FD_LOBBY; i++) { await tick(o.world, o.bots, 40); } assert.equal(o.bots[0].s.map, FD_LOBBY); assert.deepEqual(golds(o), was); assert.deepEqual(stars(o), [0, 0]); assert.equal(recs(o.store).length, 0);
});
test('見え方: 続きが ある ★に 印・行は まとまりで 折れる・名前を 外した 後も、いっしょに 遊んだ 人の 名前は のこる', async () => {
  let o = await begin(6420, 2, 'escape', 1); await half(o); for (const b of o.bots) leaveFd(o.world, b.s); const [A, B] = o.bots, id = rowOf(o)[0].id; outOf(o.world, id, A.s.charId); const [r] = rowOf(o, B); assert.match(r.line, /ソラと/); assert.equal(r.cut.join('　'), r.line); assert.equal(r.cut.length, 3); assert.match(r.cut[2], /^開いた扉\d／\d$/);
  for (const b of o.bots) o.world.placeSession(b.s, FD_LOBBY, q0.x, Math.ceil(q0.y) + 1.5, 'up', true); const rows = (t) => JSON.parse(t).filter((m) => m.t === 'script').map((m) => m.steps.at(-1)).find((x) => x[4]?.rows?.length === 5)[4].rows.map((x) => x.mid || 0);
  assert.deepEqual(rows(await door(o, B, go(o, 0, [['脱出ゲーム', 5]]))), [1, 0, 0, 0, 0]); assert.deepEqual(rows(await door(o, A, go(o, 0, [['脱出ゲーム', 5]]))), [0, 0, 0, 0, 0]); assert.deepEqual(rows(await door(o, B, go(o, 1, [['だれとする', 0], ['脱出ゲーム', 5]]))), [0, 0, 0, 0, 0], '練習の 一覧には 出ない');
});
