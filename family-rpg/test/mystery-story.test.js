// 謎解きの扉の 名探偵 ★1（物語）: 頭の 中の 家族（1〜5人）が、届いた 物だけで 最後まで 遊べるか
import test from 'node:test';
import assert from 'node:assert/strict';
import { begin, tick, finish } from './mystery-play.js';
import { crew, extra } from './famdun-play.js';
import { startFdRun, leaveFd, joinFdRun } from '../public/js/shared/world/family-dungeon.js';
import { STORY1 as T } from '../public/js/shared/data/mystery-story1.js';
import { countVotes, HINT_AT, stateOf, glowOf } from '../public/js/shared/world/mystery-story.js';
import { makeRng } from '../public/js/shared/rng.js';
import { sy, evs, act, readAll, moves, follow, doIt, answerNow, anyAnswer, goodAnswer, badAnswer } from './mystery-story-play.js';

const start = async (seed, n, o = {}) => { const r = await begin(seed, n, 1, { mode: 'case', lv: 60, ...o }); return { ...r, G: r.run.st.G, M: r.run.st.M }; };
const open = async (seed, n, o) => { const r = await start(seed, n, o); await readAll(r.world, r.bots); assert.equal(r.G.ph, 'look'); return r; };
const agree = (bots) => { for (const b of bots) if (sy(b)?.ask && !sy(b).ask.mine) act(b, 'yes'); };
const spin = async (world, bots, run, ms) => { for (let i = 0; i < ms / 1000; i++) await tick(world, bots, 20); };
// 光る 所だけを 追いかけて、章の 終わりまで
function chase(b, max = 200) { const G = b.G; for (let i = 0; i < max; i++) { G.p[b.s.charId].glow = 1; act(b, 'chat'); const s = sy(b), mv = follow(s); assert.ok(mv, `光る 所が ない ${JSON.stringify(s?.glow)}`); if (mv[0] === 'next') return i; doIt(b, mv); } assert.fail(`終わらない ${JSON.stringify(sy(b).glow)}`); }
const tie = (bots, G) => bots.forEach((b) => { b.G = G; });
async function toCh(r, ch) { const { world, bots, G } = r; tie(bots, G); for (let k = 1; k < ch; k++) { act(bots[0], 'next'); agree(bots); for (let i = 0; i < 9; i++) for (const b of bots) answerNow(b, goodAnswer(T)); await readAll(world, bots); if (k === 2) { await readAll(world, bots); assert.equal(G.ph, 'bell'); for (const b of bots) doIt(b, ['pairs', { id: G.bell }]); await readAll(world, bots); } assert.equal(G.ch, k + 1); assert.equal(G.ph, 'look'); } }

for (const n of [1, 2, 3, 5]) test(`${n}人: ばらばらに 押して 調べ、答え合わせ・ひらめき・推理ショー・ボス・終わりの 話まで`, async () => {
  const r = await start(5100 + n, n, { prac: n === 1 }), { world, bots, run, G } = r, rnd = (() => { const R = makeRng(77 + n); return () => R.next(); })(); tie(bots, G);
  assert.equal(G.ph, 'scene'); for (const b of bots) { const x = sy(b).scene.steps.find((q) => q[0] === 'seat'); if (x) assert.equal(x[1].length, n === 1 ? 5 : 1); }
  await readAll(world, bots); assert.equal(G.ph, 'look'); assert.equal(sy(bots[0]).room, 'study'); if (n > 1) assert.notEqual(sy(bots[1]).room, 'study');
  let turns = 0; const seen = new Set();
  for (; G.ph !== 'off' && turns < 6000; turns++) {
    await readAll(world, bots); if (G.ph === 'off') break;
    for (const b of bots) {
      const s = sy(b); if (!s) continue; seen.add(`${G.ph}${s.ch}`);
      if (s.ask) { if (!s.ask.mine) act(b, 'yes'); continue; } if (s.quiz) { answerNow(b, anyAnswer(rnd)); continue; }
      const l = moves(s); if (l.length && (rnd() < 0.985 || !s.next)) doIt(b, l[Math.floor(rnd() * l.length)]); else if (s.next && (!s.next.lack || rnd() < 0.05)) act(b, 'next');
    }
    if (turns % 40 === 0) await tick(world, bots, 1);
  }
  assert.equal(G.ph, 'off', `${JSON.stringify([...seen])}`); for (const k of ['look1', 'look2', 'bell2', 'look3', 'quiz4']) assert.ok(seen.has(k), k);
  for (let i = 0; i < 900 && !run.st.outro; i++) await tick(world, bots, 20); assert.ok(run.st.outro); await tick(world, bots, 2);
  for (const b of bots) { const s = sy(b); assert.equal(s?.scene?.id, 'end'); } await readAll(world, bots); assert.equal(sy(bots[0]), null);
  if (n > 1) assert.ok(await finish(world, bots, run)); else { for (let i = 0; i < 400 && bots[0].s.map !== 'famdun_gate'; i++) await tick(world, bots, 20); assert.equal(bots[0].s.map, 'famdun_gate'); }
  for (const b of bots) { const all = JSON.stringify(b.msgs.filter((m) => m.t === 'my')), bad = all.match(/.{0,60}(undefined|NaN|\[object).{0,30}/); assert.ok(!bad, bad?.[0]); }
});

test('光る 所だけを 追っても、どの 章も 終わりまで 行ける（1人・練習）', async () => {
  const r = await open(5201, 1, { prac: true }), { bots: [b], G, world } = r; tie([b], G);
  chase(b); act(b, 'next'); await readAll(world, [b]); assert.equal(G.ch, 2, '全部 うまって いれば、もう 聞かない'); assert.equal(sy(b).next.lack > 0, true);
  chase(b); act(b, 'next'); for (let i = 0; i < 9; i++) answerNow(b, goodAnswer(T)); await readAll(world, [b]); assert.equal(G.ph, 'bell'); G.p[b.s.charId].glow = 1; act(b, 'chat'); doIt(b, follow(sy(b))); await readAll(world, [b]); assert.equal(G.ch, 3);
  chase(b); assert.equal(sy(b).next.lack, 0); act(b, 'next'); await readAll(world, [b]); assert.equal(G.ch, 4); assert.equal(G.ph, 'quiz');
  for (let i = 0; i < 9; i++) answerNow(b, goodAnswer(T)); await readAll(world, [b]); assert.equal(G.ph, 'off'); assert.ok(!G.strong);
});

// 詰まる 順番が 無い 事: 状態は 増える だけ（札・聞いた 事は 消えない）なので、「今 出来る 事を 全部 した 時に、全部の 目当てが かなう」事と、「どの 1手も、ほかの 1手を 消さない」事を 確かめる
test('総当たり: どの 札から 始めても、押せる 物は 減らず、最後は 全部 そろう', async () => {
  const r = await open(5301, 1, { prac: true }), { bots: [b], G, M } = r, id = b.s.charId; tie([b], G); const base = structuredClone(G);
  const keyOf = (rnd) => { const R = makeRng(rnd); return () => R.next(); }; let checked = 0;
  const N = Number(process.env.STORY_N) || 12, kept = {}; // 奇数の seed は、前の 章で した 事を もったまま 次の 章へ
  for (const ch of [1, 2, 3]) for (let seed = 0; seed < N; seed++) {
    for (const k of Object.keys(G)) if (!(k in base)) delete G[k]; Object.assign(G, structuredClone(base), { ch, tmp: ch > 1 ? 1 : 0, tab: ch > 2 ? 1 : 0 }); if (ch > 2) G.p[id].fl.bell = 1;
    if (seed % 2 && ch > 1) { G.p[id] = structuredClone(kept[seed]); if (ch > 2) G.p[id].fl.bell = 1; }
    const rnd = keyOf(seed * 7 + ch), can = new Set(), tried = new Set(); let idle = 0; // tried … 外れた つなぎ方・返事は、もう 1度は 押さない
    for (let i = 0; i < 6000 && idle < 1500; i++) {
      const s = stateOf(M, id), l = moves(s).filter((q) => !tried.has(JSON.stringify(q))); const got = s.cards.map((c) => c.id); for (const c of can) assert.ok(got.includes(c)); got.forEach((c) => can.add(c));
      const good = l.filter(([a]) => a !== 'go'), was = JSON.stringify([G.p[id].got, G.p[id].talk, G.p[id].lies, G.p[id].fl, G.p[id].box, G.p[id].shown]); if (!l.length) break;
      const mv = good.length && rnd() < 0.8 ? good[Math.floor(rnd() * good.length)] : l[Math.floor(rnd() * l.length)]; if (['flash', 'say'].includes(mv[0])) tried.add(JSON.stringify(mv)); doIt(b, mv); if (JSON.stringify([G.p[id].got, G.p[id].talk, G.p[id].lies, G.p[id].fl, G.p[id].box, G.p[id].shown]) === was) idle++; else idle = 0;
    }
    const s = stateOf(M, id); assert.equal(s.next.lack, 0, `章${ch} seed${seed}: ${JSON.stringify(s.board.qs)} ${s.cards.map((c) => c.id)}`); assert.deepEqual(glowOf(G, id), { next: 1 }); checked++; kept[seed] = structuredClone(G.p[id]);
    if (ch === 3) assert.deepEqual(Object.keys(T.cards).filter((c) => !can.has(c)), [], '手に入らない 札');
  }
  assert.equal(checked, N * 3);
});

test('自分の 札・答えは、ほかの 人の 画面へ 出ない。知らせは 名前と 部屋だけ', async () => {
  const r = await open(5401, 2), { world, bots, G } = r, [a, b] = bots; tie(bots, G); const n = b.msgs.length; chase(a); await tick(world, bots, 30);
  const said = JSON.stringify(b.msgs.slice(n)); for (const c of G.p[a.s.charId].got) if (!G.p[b.s.charId].got.includes(c)) { assert.ok(!said.includes(`"id":"${c}","t":`), c); assert.ok(!said.includes(T.cards[c].chat), c); for (const p of T.cards[c].pages) assert.ok(!said.includes(p), p); }
  assert.ok(evs(b, 'news').some((m) => m.tx.includes('手掛かりを見つけた'))); assert.ok(!said.includes('"ok":1') || !said.includes(T.checks[1][0].opts.find((o) => o.ok).t));
  // 答えの 正しい 印は、だれにも 送らない
  for (const x of bots) for (const m of x.msgs.filter((q) => q.k === 'sy' && q.s)) { for (const c of m.s.cards) assert.ok(!JSON.stringify(c.need || {}).includes('"ok"')); assert.ok(!JSON.stringify(m.s.quiz?.opts || []).includes('"ok"')); }
  const chat = b.msgs.length; act(a, 'chat', { card: G.p[a.s.charId].got.find((c) => !T.start.includes(c)) }); b.flushQueue?.(); assert.ok(b.msgs.slice(chat).some((m) => m.t === 'chat'), 'みんなに 話す');
  act(b, 'chat', { card: 'bag' }); assert.ok(!JSON.stringify(a.msgs.filter((m) => m.t === 'chat')).includes(T.cards.bag.chat), '持って いない 札は 話せない');
});

test('答え合わせ: もう少し調べたい・1人が 答えない → 2分で 先へ・外れても 正しい 答えと 札が 入る。当たった 人だけ 名前', async () => {
  const r = await open(5501, 3), { world, bots, G } = r, [a, b, c] = bots; act(a, 'next'); assert.equal(G.ph, 'ask'); assert.equal(sy(b).ask.mine, 0); act(b, 'no'); assert.equal(G.ph, 'look');
  act(a, 'next'); agree(bots); assert.equal(G.ph, 'quiz'); for (let i = 0; i < 4; i++) { answerNow(a, goodAnswer(T)); answerNow(b, badAnswer(T)); } assert.ok(sy(a).quiz.done); assert.equal(sy(a).wait.n, 2);
  assert.ok(!JSON.stringify(sy(c)).includes('"mine":[')); await spin(world, bots, r.run, 5000); assert.equal(sy(a).wait.left, null, '読んで いる かもしれない 間は 出さない'); await spin(world, bots, r.run, 57000); assert.equal(G.ph, 'quiz'); assert.ok(sy(a).wait.left >= 57 && sy(a).wait.left <= 60); { const n = a.msgs.length; await spin(world, bots, r.run, 1000); assert.ok(!a.msgs.slice(n).some((m) => m.k === 'sy'), '数える だけで 送り直さない'); a.send({ t: 'my', k: 'in' }); assert.ok(sy(a).wait.left <= 58); } await spin(world, bots, r.run, 60000); await readAll(world, bots); assert.equal(G.ch, 2);
  const v = evs(b, 'reveal'); assert.equal(v.length, T.checks[1].length); assert.deepEqual(v[0].hit, [a.s.char.name]); assert.equal(v[0].mine, 0); assert.ok(v.at(-1).cards.length); assert.ok(sy(b).board.qs.find((q) => q.id === 'cause').a); assert.deepEqual([sy(b).board.qs.find((q) => q.id === 'when').tmp, sy(b).board.qs.find((q) => q.id === 'when').a], [1, T.qs.find((q) => q.id === 'when').tmp]);
  for (const x of bots) assert.ok(sy(x).cards.some((k) => k.id === 'wound'));
});

test('待つ: さわって いる 間は いつまでも 待つ・止まって 1分で 読んで いる 人にも 知らせる・2分で 先へ。飛んだ 話は その場で 読める', async () => {
  const hi = (b) => b.send({ t: 'my', k: 'hi' }), r = await start(5551, 3), { world, bots, G, run } = r, [a, b, c] = bots; for (const x of [a, b]) act(x, 'read', { no: 1 });
  const busy = async (ms) => { for (let i = 0; i < ms / 5000; i++) { hi(c); await spin(world, bots, run, 5000); } };
  await busy(300000); assert.equal(G.scene.no, 1, '読んで いる 間は、5分でも 待つ'); assert.equal(sy(a).wait.left, null); assert.deepEqual(sy(a).wait.who, [c.s.char.name]);
  hi(c); await spin(world, bots, run, 55000); assert.equal(sy(c).hurry, null); await spin(world, bots, run, 7000); assert.ok(sy(c).hurry.left > 0 && sy(c).hurry.left <= 60, '1分を こえたら、読んで いる 人にも'); assert.equal(sy(a).hurry, null); assert.ok(sy(a).wait.left > 0);
  hi(c); await tick(world, bots, 12); assert.equal(sy(c).hurry, null, 'さわると 消える'); assert.equal(sy(a).wait.left, null); await spin(world, bots, run, 110000); assert.equal(G.scene.no, 1, '2分までは 待つ');
  await spin(world, bots, run, 12000); assert.equal(G.scene.no, 2); assert.ok(evs(c, 'news').some((m) => m.tx.includes('先へ進んだ'))); assert.deepEqual(sy(c).skip.map((x) => x.id), ['intro']); assert.deepEqual(sy(a).skip, []);
  // つぎに さわるまでは 数えない（2つ目の 話で、また 2分 待たせない）。2つとも 後で 読める
  act(a, 'read', { no: 2 }); act(b, 'read', { no: 2 }); assert.equal(G.ph, 'look'); assert.deepEqual(sy(c).skip.map((x) => x.id), ['intro', 'morning']);
  const e = act(c, 'again', { id: 'intro' }); assert.equal(e.e, 'scene'); assert.ok(e.steps.length > 5); assert.deepEqual(sy(c).skip.map((x) => x.id), ['morning']); act(c, 'skipok'); assert.deepEqual(sy(c).skip, []); assert.ok(sy(c).rep.some((x) => x.id === 'morning'));
  // ほかの 所も 同じ
  const now = () => JSON.stringify([G.ph, G.ch, G.scene.no, G.quiz?.i]), holds = async (what) => { hi(c); const was = now(); await busy(130000); assert.equal(now(), was, `${what}: 待つ`); await spin(world, bots, run, 122000); assert.notEqual(now(), was, `${what}: 先へ`); hi(c); await tick(world, bots, 2); };
  act(a, 'next'); act(b, 'yes'); await holds('ask'); assert.equal(G.ph, 'quiz'); for (let i = 0; i < 9; i++) for (const x of [a, b]) answerNow(x, goodAnswer(T)); await holds('答え合わせ'); await readAll(world, bots); assert.equal(G.ch, 2);
  act(a, 'next'); act(b, 'yes'); act(c, 'yes'); for (let i = 0; i < 9; i++) for (const x of bots) answerNow(x, goodAnswer(T)); await readAll(world, bots); assert.equal(G.ph, 'bell'); for (const x of [a, b]) doIt(x, ['pairs', { id: G.bell }]); await holds('鐘'); await readAll(world, bots); assert.equal(G.ch, 3);
  act(a, 'next'); act(b, 'yes'); act(c, 'yes'); await readAll(world, bots); assert.equal(G.ph, 'quiz'); for (const x of [a, b]) answerNow(x, goodAnswer(T)); await holds('推理ショー');
});
test('札を 見せたら、かならず 何か 返る（どの 章・どの 人・どの 札でも）', async () => {
  const r = await open(5561, 1, { prac: true }), { bots, G } = r, [b] = bots; tie(bots, G); const id = b.s.charId;
  for (const ch of [1, 2, 3]) for (const c of Object.keys(T.cards)) { G.ch = ch; G.p[id].got = Object.keys(T.cards); for (const who of Object.keys(T.talk)) { const n = b.msgs.length; act(b, 'show', { who, card: c }); const e = b.msgs.slice(n).filter((m) => m.k === 'ev' && m.e !== 'news'); assert.ok(e.length && e.every((m) => m.tx || m.lines?.length), `${ch} ${c} ${who}`); } }
});

test('推理ショー: 多い 答え・同じ 数なら 正しい 方・1回目は 返し・2回 外れたら 先へ。強い ボスは 問3だけ', async () => {
  const K = (k, at, ok = false) => ({ k, at, ok }); assert.equal(countVotes([K('a', 1), K('+', 2, true)]).k, '+'); assert.equal(countVotes([K('b', 3), K('a', 1), K('a', 2)]).k, 'a'); assert.equal(countVotes([K('b', 2), K('a', 1)]).k, 'a'); assert.equal(countVotes([K('+', 1, true), K('a', 2), K('a', 3)]).k, 'a');
  for (const bad of [0, 2]) {
    const r = await open(5600 + bad, 2), { world, bots, G, run } = r; await toCh(r, 3); act(bots[0], 'next'); agree(bots); await readAll(world, bots); assert.equal(G.ph, 'quiz');
    for (let i = 0; i < T.show.length; i++) {
      assert.equal(sy(bots[0]).quiz.i, i);
      if (i === bad) { for (const b of bots) answerNow(b, badAnswer(T)); assert.equal(sy(bots[0]).quiz.i, i); assert.ok(sy(bots[0]).quiz.back.length); assert.equal(sy(bots[0]).quiz.tries, 1); for (const b of bots) answerNow(b, badAnswer(T)); assert.equal(evs(bots[1], 'reveal').at(-1).ok, 0); } else for (const b of bots) answerNow(b, goodAnswer(T));
    }
    assert.equal(!!G.strong, bad === 2); await readAll(world, bots); assert.equal(G.ph, 'off'); await tick(world, bots, 2); assert.equal(!!run.st.strong, bad === 2);
  }
});

test('抜ける・もどる・つなぎ直し・放って おく・とちゅうから 入る人で 止まらない', async () => {
  const r = await start(5701, 3), { world, bots, G, run, M } = r, [a, b, c] = bots; tie(bots, G);
  act(a, 'read', { no: 1 }); act(b, 'read', { no: 1 }); assert.equal(G.scene.no, 1); assert.equal(sy(a).wait.n, 2); await spin(world, bots, run, 122000); assert.equal(G.scene.no, 2, '1人 放って おいても 2分で 次の 場面'); assert.ok(evs(c, 'news').length);
  c.s.away = true; await readAll(world, [a, b]); assert.equal(G.ph, 'look', '切れた 人は 数えない'); chase(a); act(a, 'next'); act(b, 'yes'); for (let i = 0; i < 4; i++) { answerNow(b, goodAnswer(T)); } await readAll(world, [a, b]); assert.equal(G.ch, 2);
  c.s.away = false; c.s.conn = c.conn = { ...c.conn }; const n = c.msgs.length; await tick(world, bots, 3); const s = c.msgs.slice(n).filter((m) => m.k === 'sy').pop()?.s; assert.equal(s?.ch, 2, 'つなぎ直しで 全部 送り直す'); assert.ok(s.cards.some((q) => q.id === 'wound'), '配られた 札は もどった 人にも'); assert.ok(s.board.qs.find((q) => q.id === 'cause').a);
  // 放って ある 人は、1回だけ 2分 待つ。その 後は 数えない
  for (let i = 0; i < 125; i++) { a.send({ t: 'my', k: 'hi' }); b.send({ t: 'my', k: 'hi' }); await tick(world, bots, 20); } assert.ok(!M.ids().includes(c.s.charId)); act(a, 'next'); act(b, 'yes'); assert.equal(G.ph, 'ask', '知らせずに 飛ばさない'); await spin(world, bots, run, 122000); assert.equal(G.ph, 'quiz'); assert.equal(sy(a).quiz.names.length, 2, '1回 待った 後は 数えない');
  leaveFd(world, b.s); for (let i = 0; i < 9; i++) answerNow(a, goodAnswer(T)); await spin(world, bots, run, 32000); assert.equal(G.ph, 'scene'); assert.equal(G.scene.id, 'none');
  joinFdRun(world, run, b.s); await tick(world, bots, 3); assert.equal(sy(b).scene.id, 'none', 'もどった 人は 今の 場面から'); await readAll(world, bots); assert.equal(G.ph, 'bell');
  doIt(a, ['pairs', { id: 'bell' }]); doIt(b, ['pairs', { id: 'bell' }]); await tick(world, bots, 3); assert.equal(G.scene?.id, 'flash:bell', '1回 飛ばした 人は、さわるまで 待たない'); await readAll(world, bots); assert.equal(G.ch, 3); assert.ok(evs(c, 'flash').some((m) => m.ok && m.id === 'bell')); assert.equal(sy(c).board.qs.find((q) => q.id === 'when').tmp, 0);
  { const n2 = a.msgs.length; a.send({ t: 'my', k: 'in' }); assert.equal(a.msgs.slice(n2).filter((m) => m.k === 'sy').pop()?.s.ch, 3, '画面を 開き直した 時'); }
});

test('とちゅうから 入った 人にも、全員に 配った 札と 開いた 答えが ある。始まる 所は 席の 順', async () => {
  const r = await open(5751, 2), { world, bots, G, run } = r; await toCh(r, 2); const d = await extra(world, 3, 60); joinFdRun(world, run, d.s); await tick(world, [...bots, d], 12);
  const s = sy(d); assert.equal(s.ch, 2); assert.ok(T.checks[1].flatMap((q) => q.give).every((c) => s.cards.some((x) => x.id === c))); assert.ok(s.board.qs.find((q) => q.id === 'cause').a); assert.equal(s.room, T.starts[2][2]);
  act(bots[0], 'next'); agree([...bots, d]); assert.equal(G.ph, 'quiz'); assert.equal(sy(d).quiz.i, 0);
});

test('ヒント: 60秒で 光り、2・3・4分で 1段ずつ。進むと 数え直し。ボードの ヒントは いつでも', async () => {
  const r = await open(5801, 1, { prac: true }), { world, bots, G, run } = r, [b] = bots; await spin(world, bots, run, HINT_AT[0] - 3000); assert.equal(sy(b).glow, null); await spin(world, bots, run, 5000); assert.ok(sy(b).glow); assert.equal(sy(b).hint, null);
  for (let i = 1; i < 4; i++) { await spin(world, bots, run, HINT_AT[i] - HINT_AT[i - 1]); assert.equal(sy(b).hint.lv, i); assert.ok(sy(b).hint.text); }
  tie(bots, G); doIt(b, follow(sy(b))); assert.equal(sy(b).glow, null); act(b, 'hint'); act(b, 'hint'); assert.equal(sy(b).hint.lv, 2);
});

test('古い 画面の 人は 入れない（★2は 今のまま 入れる）。へんな 送り物では 何も おきない', async () => {
  for (const [star, my, ok] of [[1, 0, false], [1, 1, true], [2, 0, true]]) { const o = await crew(5900 + star, 2, 60); for (const q of o.bots) Object.assign(q.s.conn, { web: true, fdMy: true, fdStory: !!my }); assert.equal(!!startFdRun(o.world, o.bots.map((q) => q.s), 'case', star), ok); }
  { const o = await crew(5910, 2, 60); for (const q of o.bots) Object.assign(q.s.conn, { web: true, fdMy: true, fdStory: q === o.bots[0] }); const run = startFdRun(o.world, o.bots.map((q) => q.s), 'case', 1); assert.ok(run); assert.equal(run.ids.size, 1, '古い 画面の 人だけ、広間に のこる'); }
  const r = await open(5920, 2), { bots: [b], G } = r, was = JSON.stringify(G);
  for (const m of [{}, { a: 'go', room: '__proto__' }, { a: 'go', room: 'guest' }, { a: 'look', spot: 'constructor' }, { a: 'look' }, { a: 'talk', who: 'toString', topic: 'night' }, { a: 'talk', who: 'c1_2', topic: 'night' }, { a: 'show', who: 'c1_4', card: 'ice' }, { a: 'say', card: 'wound', i: 1 }, { a: 'flash', id: '__proto__', c: ['bell', 'wound'] }, { a: 'ans', v: 1 }, { a: 'read', no: 1 }, { a: 'yes' }, { a: 'no' }, { a: 'constructor' }, { a: 'again', id: 'truth' }, { a: 'chat', card: 'bag' }]) b.send({ t: 'my', k: 'sy', ...m });
  assert.equal(JSON.stringify(G), was);
});

test('ひらめき: 1枚だけ 合う 時の 返事・ヒントは 押すたびに とどく（3段目は 正しい 2枚）・どの 組でも 解ける', async () => {
  const r = await open(6101, 1, { prac: true }), [b] = r.bots, { G } = r; tie(r.bots, G); const id = b.s.charId, P = G.p[id]; G.ph = 'bell'; G.bell = 'bell'; P.got = ['bell', 'wound', 'light', 'pose', 'dinner']; act(b, 'chat');
  const t = (c) => act(b, 'flash', { id: 'bell', c }); let e = t(['pose', 'dinner']); assert.deepEqual([e.ok, e.near, e.tx], [0, 0, T.flashMiss]); e = t(['pose', 'wound']); assert.deepEqual([e.ok, e.near, e.tx], [0, 1, [].concat(T.flashNear)[0]]);
  const n = evs(b, 'hint').length; for (let i = 1; i < 7; i++) { act(b, 'hint', { flash: 'bell' }); const s = sy(b); assert.equal(s.hint.of, 'flash:bell'); assert.equal(s.hint.lv, Math.min(3, i)); assert.ok(s.hint.text); assert.equal(evs(b, 'hint').length, n + i); assert.equal(evs(b, 'hint').at(-1).tx, s.hint.text); }
  assert.equal(sy(b).hint.text, `「${T.cards.bell.t}」と「${T.cards.wound.t}」をつなごう。`); e = t(['wound', 'light']); assert.equal(e.ok, 1); assert.deepEqual(e.c, ['wound', 'light']);
});
test('まだ 聞いて いない 話: 手紙を「昨日の夕食」で 解いても、ラッパを 見せて いない 人には 印が 出る。見せたら 消える', async () => {
  const r = await open(6102, 1, { prac: true }), { bots, G } = r, [b] = bots; await toCh(r, 3); const P = G.p[b.s.charId], at = () => { act(b, 'chat'); const s = sy(b); return s.rooms.map((x) => x.talk).reduce((p, q) => p + q, 0); };
  for (const [who, t] of Object.entries(T.talk)) for (const q of [].concat(t.topics)) (P.talk[who] ||= {})[q.id] = 1; const V = Object.keys(T.people).find((k) => T.people[k].name === 'ヴィクトル'), M = r.M;
  P.got = ['letter', 'dinner']; P.shown = {}; act(b, 'flash', { id: 'letter', c: ['letter', 'dinner'] }); assert.ok(P.fl.letter); const no = at(); P.got.push('horn'); const yes = at(); assert.equal(yes, no + 1); assert.equal(sy(b).next.talk, yes);
  const room = sy(b).rooms.find((x) => { act(b, 'go', { room: x.id }); return sy(b).people.some((p) => p.id === V); }); assert.ok(room.talk && sy(b).people.find((p) => p.id === V).more); act(b, 'show', { who: V, card: 'horn' }); assert.ok(P.got.includes('ear')); assert.equal(sy(b).people.find((p) => p.id === V).more, 0); assert.ok(M);
});
test('答え合わせ: もう 全員が 解いた 問いは 1まいの まとめ。1人の 時は「見事に当てた」を 出さない。語りは 本人の 言葉に 入れない', async () => {
  for (const n of [1, 2]) {
    const r = await open(6110 + n, n, { prac: n === 1 }), { bots, G, world } = r; for (const b of bots) assert.equal(sy(b).solo, n === 1 ? 1 : 0); assert.ok(Object.values(sy(bots[0]).papers).some((p) => p.saw.length) && Object.values(sy(bots[0]).papers).every((p) => !p.said.length));
    for (const q of T.checks[1]) { G.p[bots[0].s.charId].box[q.q] = q.opts.findIndex((o) => o.ok); } await tick(world, bots, 1); act(bots[0], 'next'); if (n > 1) { const x = sy(bots[1]); assert.ok(x.ask && !x.ask.mine && x.next.t && x.next.lack > 0); } agree(bots); // 返事を する 人にも、残りが 分かる
    if (n > 1) { assert.equal(sy(bots[0]).quiz.pre, 1); assert.ok(sy(bots[0]).quiz.names.some((x) => !x.ok && x.at)); for (let i = 0; i < 9; i++) answerNow(bots[1], goodAnswer(T)); const l = evs(bots[0], 'reveal'); assert.equal(evs(bots[0], 'sum').length, 0); assert.equal(l.length, 4); for (const e of l) assert.deepEqual(e.hit.length, 1); } // 聞かれなかった 人の 名前は 出さない
    else { assert.equal(evs(bots[0], 'reveal').length, 0); const e = evs(bots[0], 'sum'); assert.equal(e.length, 1); assert.equal(e[0].l.length, 4); assert.ok(e[0].l.every((x) => x.q && x.tx)); }
  }
});
test('かばん: 家族が 先に 開けた 時は、どうすれば 自分でも 開くかを 言う。聞けば 開く。部屋の「あと」は、印の 数と 同じ', async () => {
  const r = await open(5571, 2), { bots, G } = r, [a, b] = bots; tie(bots, G); G.ch = 2; const P = G.p[a.s.charId], need = T.cards.bag.need; P.got.push('ice'); act(a, 'go', { room: 'guest' }); const room = () => sy(a).rooms.find((x) => x.id === 'guest'), dots = () => sy(a).spots.filter((s) => !s.seen).length;
  assert.equal(room().left, dots()); act(a, 'look', { spot: 'bag' }); assert.equal(evs(a, 'line').at(-1).tx, need.line); assert.equal(room().left, dots());
  G.p[b.s.charId].got.push('bag'); act(a, 'look', { spot: 'bag' }); assert.equal(evs(a, 'line').at(-1).tx, need.line + need.tip); assert.ok(!P.got.includes('bag'));
  const at = Object.keys(T.rooms).find((x) => { act(a, 'go', { room: x }); return sy(a).people.some((q) => q.id === need.shown[0]); }); assert.ok(at); act(a, 'show', { who: need.shown[0], card: 'ice' }); act(a, 'go', { room: 'guest' }); assert.ok(!sy(a).spots.find((s) => s.id === 'bag').seen, 'また まだの 印に もどる'); assert.equal(room().left, dots()); act(a, 'look', { spot: 'bag' }); assert.ok(P.got.includes('bag'));
});
